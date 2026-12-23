import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const m = vi.hoisted(() => ({ status: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({ coinbaseSellStatus: m.status, startCoinbaseSell: vi.fn() }));
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (s: string) => s, lang: "es" }), useT: () => (s: string) => s }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({}) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => vi.fn() }));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
vi.mock("@/components/sofia-guide", () => ({ SofiaGuide: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@/components/cashapp-btc", () => ({ CashAppBtc: () => null }));
vi.mock("@/components/stablecoin-withdraw", () => ({ StablecoinWithdraw: () => null }));
vi.mock("@/components/moneygram-cash", () => ({ MoneygramCash: () => null, useMoneygramAccess: () => ({ data: null }) }));
vi.mock("@/components/funds-kept-card", () => ({ FundsKeptCard: () => null }));
vi.mock("@/components/withdraw-picker", () => ({ WithdrawPicker: () => null, WithdrawBrandHeader: () => null, MoneyGuidesRow: () => null }));
vi.mock("@/components/ui/dialog", () => ({ Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (o: boolean) => void; children: ReactNode }) => open ? <div role="dialog"><button onClick={() => onOpenChange(false)}>Cerrar prueba</button>{children}</div> : null, DialogHeader: ({ children }: { children: ReactNode }) => <>{children}</>, DialogTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>, DialogDescription: ({ children }: { children: ReactNode }) => <p>{children}</p> }));
vi.mock("@/components/ui/action-sheet", () => ({ ActionSheetContent: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@/lib/wallet-actions", () => ({ USDC_MINT: "mint", readTokenBalance: () => Promise.resolve(0n), toBaseUnits: (s: string) => BigInt(Math.round(Number(s) * 1e6)) }));
import { OfframpButton } from "@/components/offramp-dialog";
import { SELL_FLAG } from "@/components/coinbase-sell";
const wallet = "11111111111111111111111111111111";
const sale = { id: "sale", toAddress: wallet, amount: "5", fiat: null };
beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); window.history.replaceState({}, "", "/wallet"); m.status.mockResolvedValue({ success: true, sell: null }); });
afterEach(cleanup);
it("does not reopen withdrawals from a stale browser hint without a real order", async () => {
  localStorage.setItem(SELL_FLAG, String(Date.now()));
  render(<OfframpButton wallet={wallet} trial={false} />);
  await waitFor(() => expect(localStorage.getItem(SELL_FLAG)).toBeNull());
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent(window, new Event("focus"));
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("resumes a real Coinbase order once, but closing it stops focus and remount reopening", async () => {
  localStorage.setItem(SELL_FLAG, String(Date.now()));
  m.status.mockResolvedValue({ success: true, sell: sale });
  const view = render(<OfframpButton wallet={wallet} trial={false} />);
  await screen.findByRole("dialog");
  fireEvent.click(screen.getByRole("button", { name: "Cerrar prueba" }));
  expect(localStorage.getItem(SELL_FLAG)).toBeNull();
  fireEvent(window, new Event("focus"));
  expect(screen.queryByRole("dialog")).toBeNull();
  view.unmount();
  render(<OfframpButton wallet={wallet} trial={false} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /^Retirar$/ }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});
it("does not open a dismissed order on Coinbase redirect and preserves router history", async () => {
  localStorage.setItem("boveda:cb-sell-dismissed", JSON.stringify([sale.id]));
  window.history.replaceState({ __TSR_index: 3 }, "", "/wallet?cb_sell=1#return");
  m.status.mockResolvedValue({ success: true, sell: sale });
  render(<OfframpButton wallet={wallet} trial={false} />);
  await waitFor(() => expect(m.status).toHaveBeenCalled());
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(window.location.search).toBe("");
  expect(window.location.hash).toBe("#return");
  expect(window.history.state.__TSR_index).toBe(3);
});
it("ignores a failed status lookup rather than opening a withdrawal", async () => {
  localStorage.setItem(SELL_FLAG, String(Date.now()));
  m.status.mockRejectedValue(new Error("offline"));
  render(<OfframpButton wallet={wallet} trial={false} />);
  await waitFor(() => expect(m.status).toHaveBeenCalled());
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("ignores an outstanding lookup completed after the user closed the sheet", async () => {
  let resolve!: (value: unknown) => void;
  m.status.mockReturnValue(new Promise(r => { resolve = r; }));
  localStorage.setItem(SELL_FLAG, String(Date.now()));
  render(<OfframpButton wallet={wallet} trial={false} />);
  fireEvent.click(screen.getByRole("button", { name: /^Retirar$/ }));
  fireEvent.click(screen.getByRole("button", { name: "Cerrar prueba" }));
  resolve({ success: true, sell: sale });
  await waitFor(() => expect(localStorage.getItem(SELL_FLAG)).toBeNull());
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps checking after the Coinbase redirect until the order is listed", async () => {
  vi.useFakeTimers();
  try {
    window.history.replaceState({}, "", "/wallet?cb_sell=1");
    localStorage.setItem(SELL_FLAG, String(Date.now()));
    m.status.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ success: true, sell: null }).mockResolvedValue({ success: true, sell: sale });
    render(<OfframpButton wallet={wallet} trial={false} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.queryByRole("dialog")).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(localStorage.getItem(SELL_FLAG)).not.toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  } finally { vi.useRealTimers(); }
});
it("stops checking after the redirect when no order ever appears", async () => {
  vi.useFakeTimers();
  try {
    window.history.replaceState({}, "", "/wallet?cb_sell=1");
    localStorage.setItem(SELL_FLAG, String(Date.now()));
    render(<OfframpButton wallet={wallet} trial={false} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(m.status).toHaveBeenCalledTimes(8);
    expect(localStorage.getItem(SELL_FLAG)).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  } finally { vi.useRealTimers(); }
});
