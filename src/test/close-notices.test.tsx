import { createContext } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ get: vi.fn(), update: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/predict-close-notices.functions", () => ({ getCloseNotices: api.get, updateCloseNotices: api.update }));
vi.mock("@/hooks/use-boveda-session", () => ({ BovedaSessionContext: createContext<unknown>(null) }));
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { useCloseNotices } from "@/hooks/use-close-notices";
const n = { signature: "sig1", reason: "trail", title: "BTC", cost_micro: "5000000", estimate_micro: "6200000", created_at: "2026-12-27T03:50:00Z", seen: false, dismissed: false };
let rows = [n];
const session = (wallet: string, authenticated = true) => ({ authenticated, walletAddress: wallet, security: { email: `${wallet}@example.com` } }) as BovedaSession;
const setup = (s: BovedaSession) => {
 const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
 return renderHook(() => useCloseNotices(), { wrapper: ({ children }) => <QueryClientProvider client={client}><BovedaSessionContext.Provider value={s}>{children}</BovedaSessionContext.Provider></QueryClientProvider> });
};
beforeEach(() => { rows = [{ ...n }]; api.get.mockReset().mockImplementation(async ({ data }) => data.wallet === "packrat" ? rows.filter((r) => !r.dismissed) : []); api.update.mockReset().mockImplementation(async ({ data }) => { rows = rows.map((r) => data.signatures.includes(r.signature) ? { ...r, seen: true, dismissed: data.dismiss } : r); return { success: true }; }); });
afterEach(cleanup);
describe("Campanita de cierres automáticos", () => {
 it("loads an unread notice, marks it seen without deleting it, and retains it on remount", async () => {
  const h = setup(session("packrat"));
  await waitFor(() => expect(h.result.current.unread).toBe(true));
  act(() => h.result.current.markSeen());
  await waitFor(() => expect(h.result.current.unread).toBe(false));
  expect(h.result.current.notices).toHaveLength(1);
  h.unmount();
  const reopened = setup(session("packrat"));
  await waitFor(() => expect(reopened.result.current.notices).toHaveLength(1));
  expect(reopened.result.current.unread).toBe(false);
 });
 it("dismisses only the selected notice and refreshes the list", async () => {
  const h = setup(session("packrat"));
  await waitFor(() => expect(h.result.current.notices).toHaveLength(1));
  act(() => h.result.current.dismiss("sig1"));
  await waitFor(() => expect(h.result.current.notices).toHaveLength(0));
  expect(api.update.mock.calls[0]?.[0]).toEqual({ data: { signatures: ["sig1"], dismiss: true } });
 });
 it("does not show the previous wallet's notices to another account or visitors", async () => {
  const owner = setup(session("packrat"));
  await waitFor(() => expect(owner.result.current.notices).toHaveLength(1));
  const other = setup(session("other"));
  await waitFor(() => expect(api.get).toHaveBeenCalledWith({ data: { wallet: "other" } }));
  expect(other.result.current.notices).toHaveLength(0);
  api.get.mockClear();
  const guest = setup(session("packrat", false));
  expect(guest.result.current.notices).toHaveLength(0);
  expect(api.get).not.toHaveBeenCalled();
 });
});
