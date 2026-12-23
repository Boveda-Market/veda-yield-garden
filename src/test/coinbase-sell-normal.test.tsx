import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ status: vi.fn(), start: vi.fn(), balance: vi.fn(), transfer: vi.fn(), sign: vi.fn(), report: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ signAndSend: m.sign }) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => m.report }));
vi.mock("@/lib/i18n", () => ({ useT: () => (s: string, args?: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => args?.[k] ?? k) }));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({ coinbaseSellStatus: m.status, startCoinbaseSell: m.start }));
vi.mock("@/lib/wallet-actions", () => ({ USDC_MINT: "mint", readTokenBalance: m.balance, buildTransfer: m.transfer, toBaseUnits: (s: string) => BigInt(Math.round(Number(s) * 1e6)) }));
import { CoinbaseSell } from "@/components/coinbase-sell";
const wallet = "11111111111111111111111111111111";
beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); m.status.mockResolvedValue({ success: true, sell: null }); m.balance.mockResolvedValue(20_000_000n); m.transfer.mockResolvedValue(new Uint8Array([1])); m.sign.mockResolvedValue("confirmed-signature"); });
afterEach(cleanup);
it("offers the normal Coinbase sale without a full-exit option", async () => {
  render(<CoinbaseSell wallet={wallet} />);
  expect(await screen.findByRole("button", { name: "Retirar a mi saldo de Coinbase" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "Retirar todo a Coinbase" })).toBeNull();
  expect(m.sign).not.toHaveBeenCalled();
});
it("sends a normal sale with its standard fee even when an old full-exit flag remains", async () => {
  localStorage.setItem("boveda:cb-sell-all", String(Date.now()));
  m.status.mockResolvedValue({ success: true, sell: { id: "sale", toAddress: wallet, amount: "10", fiat: null } });
  render(<CoinbaseSell wallet={wallet} />);
  await screen.findByText("¡Listo! El dinero llegará a tu saldo de Coinbase.");
  expect(m.transfer).toHaveBeenCalledWith({ from: wallet, to: wallet, asset: "USDC", amount: 10_000_000n, fee: 250_000n });
  expect(m.report).toHaveBeenCalledWith("confirmed-signature", "withdraw");
  expect(localStorage.getItem("boveda:cb-sell-all")).toBeNull();
});
it("does not authorize a sale whose amount plus standard fee exceeds the dollar balance", async () => {
  m.balance.mockResolvedValue(4_997_000n);
  m.status.mockResolvedValue({ success: true, sell: { id: "short", toAddress: wallet, amount: "5", fiat: null } });
  render(<CoinbaseSell wallet={wallet} />);
  await screen.findByText("Saldo disponible insuficiente para esta cantidad");
  await waitFor(() => expect(screen.getByRole("button", { name: "Confirmar retiro" })).toBeDisabled());
  expect(m.transfer).not.toHaveBeenCalled(); expect(m.sign).not.toHaveBeenCalled();
});
