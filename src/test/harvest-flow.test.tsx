import { act, fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
const mocks = vi.hoisted(() => ({ review: vi.fn(), prepare: vi.fn(), send: vi.fn(), status: vi.fn(), invalidate: vi.fn(), refill: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: unknown }) => children, useRouter: () => null }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-query", async (original) => ({ ...(await original<object>()), useQueryClient: () => ({ invalidateQueries: mocks.invalidate }) }));
vi.mock("@/lib/harvest.functions", () => ({ simulateRealHarvest: mocks.review, prepareRealHarvest: mocks.prepare }));
vi.mock("@/lib/compound.functions", () => ({ prepareRealCompound: async () => ({ success: false, message: "" }) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => async () => undefined }));
vi.mock("@/lib/pilot-deposit.functions", () => ({ pilotDepositStatus: mocks.status }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: mocks.refill }));
import { HarvestDialog } from "@/components/harvest-dialog";
import { HarvestAllDialog } from "@/components/harvest-all-dialog";
const track = vi.fn<(event: string, properties?: Record<string, unknown>) => string | null>(() => null);
beforeEach(() => { window.__lovableEvents = { track }; });
afterEach(() => { cleanup(); vi.resetAllMocks(); vi.useRealTimers(); delete window.__lovableEvents; });
const wallet = "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR", position = "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1";
function show(connected = wallet) {
  const session: BovedaSession = { ready: true, authenticated: true, userId: "verified", label: "Owner", walletAddress: connected, error: null, login: vi.fn(), logout: vi.fn(), signAndSend: mocks.send };
  render(<BovedaSessionContext.Provider value={session}><HarvestDialog wallet={wallet} position={position} vaultId="met" onClose={vi.fn()} /></BovedaSessionContext.Provider>);
}
it("shows the quote on open and freshly prepares new MET harvests before owner signing", async () => {
  mocks.review.mockResolvedValue({ success: true, feeRaw: "100" });
  mocks.prepare.mockResolvedValue({ success: true, prepared: { wallet, position, transaction: btoa("unsigned"), expiresAt: Date.now() + 30_000 } });
  mocks.send.mockResolvedValue("signature");
  mocks.status.mockResolvedValue({ status: "confirmed" });
  show();
  await waitFor(() => expect(screen.getByRole("button", { name: "Confirmar cosecha" })).toBeEnabled());
  expect(mocks.prepare).not.toHaveBeenCalled();
  expect(track).not.toHaveBeenCalled();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Confirmar cosecha" })));
  expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet, position, vaultId: "met", maximumFeeRaw: "100" } });
  expect(mocks.send).toHaveBeenCalledTimes(1);
  expect(mocks.invalidate).toHaveBeenCalledWith({ queryKey: ["meteora-history", wallet] });
  expect(track).toHaveBeenCalledExactlyOnceWith("project.harvest_confirmed", {});
});
it("does not enable owner signing with a different connected wallet", async () => {
  mocks.review.mockResolvedValue({ success: true, feeRaw: "100" });
  show(position);
  await waitFor(() => expect(mocks.review).toHaveBeenCalled());
  expect(screen.queryByRole("button", { name: "Confirmar cosecha" })).not.toBeInTheDocument();
  expect(mocks.send).not.toHaveBeenCalled();
  expect(track).not.toHaveBeenCalled();
});
function ready() {
  mocks.review.mockResolvedValue({ success: true, feeRaw: "100" });
  mocks.prepare.mockResolvedValue({ success: true, prepared: { wallet, position, transaction: btoa("unsigned"), expiresAt: Date.now() + 120_000 } });
  mocks.send.mockResolvedValue("signature");
}
it.each(["confirmed", "finalized"])("counts exactly once after %s, with no personal properties", async (status) => {
  ready();
  let confirm: ((value: { status: string }) => void) | undefined;
  mocks.status.mockReturnValue(new Promise<{ status: string }>((resolve) => { confirm = resolve; }));
  show();
  const button = await screen.findByRole("button", { name: "Confirmar cosecha" });
  await act(async () => fireEvent.click(button));
  await waitFor(() => expect(mocks.status).toHaveBeenCalled());
  expect(track).not.toHaveBeenCalled();
  await act(async () => { confirm?.({ status }); });
  expect(track).toHaveBeenCalledExactlyOnceWith("project.harvest_confirmed", {});
  fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
  expect(track).toHaveBeenCalledTimes(1);
});
it.each(["rejected", "failed", "unprepared"])("does not count a %s harvest", async (outcome) => {
  ready();
  if (outcome === "rejected") mocks.send.mockRejectedValue(new Error("cancelled"));
  if (outcome === "failed") mocks.status.mockResolvedValue({ status: "failed" });
  if (outcome === "unprepared") mocks.prepare.mockResolvedValue({ success: false, message: "unavailable" });
  show();
  const button = await screen.findByRole("button", { name: "Confirmar cosecha" });
  await act(async () => fireEvent.click(button));
  expect(track).not.toHaveBeenCalled();
});
it("does not count a pending harvest that times out", async () => {
  ready(); mocks.status.mockResolvedValue({ status: "pending" }); show();
  const button = await screen.findByRole("button", { name: "Confirmar cosecha" });
  vi.useFakeTimers();
  await act(async () => { fireEvent.click(button); await vi.advanceTimersByTimeAsync(60_000); });
  expect(mocks.status).toHaveBeenCalledTimes(30);
  expect(track).not.toHaveBeenCalled();
});
it("counts each confirmed batch harvest but not reserve refills or failed harvests", async () => {
  mocks.review.mockResolvedValue({ success: true, feeRaw: "100", net: "1" });
  mocks.prepare.mockImplementation(async ({ data }: { data: { position: string } }) => ({ success: true, net: "1", prepared: { position: data.position, transaction: btoa("unsigned") } }));
  mocks.refill.mockResolvedValue({ success: true, transaction: btoa("refill"), chargeMicro: "1000" });
  mocks.send.mockResolvedValueOnce("refill").mockResolvedValueOnce("first").mockResolvedValueOnce("second").mockResolvedValueOnce("third");
  mocks.status.mockImplementation(async ({ data }: { data: { signature: string } }) => ({ status: data.signature === "second" ? "failed" : data.signature === "third" ? "finalized" : "confirmed" }));
  const session: BovedaSession = { ready: true, authenticated: true, userId: "verified", label: "Owner", walletAddress: wallet, error: null, login: vi.fn(), logout: vi.fn(), signAndSend: mocks.send };
  render(<BovedaSessionContext.Provider value={session}><HarvestAllDialog wallet={wallet} targets={[{ position, vaultId: "met" }, { position: "second", vaultId: "sol" }, { position: "third", vaultId: "met" }]} onClose={vi.fn()} /></BovedaSessionContext.Provider>);
  const button = await screen.findByRole("button", { name: "Confirmar cosecha de todo" });
  expect(track).not.toHaveBeenCalled();
  await act(async () => fireEvent.click(button));
  expect(mocks.send).toHaveBeenCalledTimes(4);
  expect(track.mock.calls).toEqual([["project.harvest_confirmed", {}], ["project.harvest_confirmed", {}]]);
});