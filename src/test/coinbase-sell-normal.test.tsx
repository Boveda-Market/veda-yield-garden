import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  await waitFor(() => expect(screen.getByRole("button", { name: "Retirar $19.51 a Coinbase" })).toBeEnabled());
  expect(screen.queryByRole("button", { name: "Retirar todo a Coinbase" })).toBeNull();
  expect(m.sign).not.toHaveBeenCalled();
});
it("starts Coinbase with the chosen amount and leaves reserve separate", async () => {
  const popup = { location: { href: "" }, close: vi.fn() };
  vi.spyOn(window, "open").mockReturnValue(popup as unknown as Window);
  m.start.mockResolvedValue({ success: true, url: "https://pay.coinbase.com/test" });
  render(<CoinbaseSell wallet={wallet} reserveUsd={3.82} />);
  await waitFor(() => expect(screen.getByLabelText("Monto a retirar")).toHaveValue("19.51"));
  fireEvent.click(screen.getByRole("button", { name: "50%" }));
  expect(screen.getByLabelText("Monto a retirar")).toHaveValue("9.75");
  fireEvent.click(screen.getByRole("button", { name: "Retirar $9.75 a Coinbase" }));
  await waitFor(() => expect(m.start).toHaveBeenCalledWith({ data: { wallet, amount: "9.75", origin: window.location.origin } }));
  expect(m.sign).not.toHaveBeenCalled();
  expect(popup.location.href).toBe("https://pay.coinbase.com/test");
  vi.restoreAllMocks();
});
it("blocks a manually chosen amount when the fee would exceed the balance", async () => {
  m.balance.mockResolvedValue(4_997_000n);
  render(<CoinbaseSell wallet={wallet} />);
  await waitFor(() => expect(screen.getByLabelText("Monto a retirar")).toHaveValue("4.87"));
  fireEvent.change(screen.getByLabelText("Monto a retirar"), { target: { value: "5" } });
  expect(screen.getByRole("button", { name: "Retirar $5 a Coinbase" })).toBeDisabled();
  expect(m.start).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Máximo" }));
  expect(screen.getByRole("button", { name: "Retirar $4.87 a Coinbase" })).toBeEnabled();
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
  expect(screen.queryByRole("button", { name: "Confirmar retiro" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  expect(m.transfer).not.toHaveBeenCalled(); expect(m.sign).not.toHaveBeenCalled();
});
it("signs a pending Coinbase order only once when several status checks overlap", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "once", toAddress: wallet, amount: "8.02", fiat: null } });
  let finish: (sig: string) => void = () => {};
  m.sign.mockImplementation(() => new Promise<string>((resolve) => { finish = resolve; }));
  render(<CoinbaseSell wallet={wallet} />);
  await waitFor(() => expect(m.sign).toHaveBeenCalledTimes(1));
  for (let i = 0; i < 3; i++) { fireEvent(window, new Event("focus")); fireEvent(document, new Event("visibilitychange")); }
  await new Promise((r) => setTimeout(r, 50));
  finish("confirmed-signature");
  await screen.findByText("¡Listo! El dinero llegará a tu saldo de Coinbase.");
  expect(m.sign).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(JSON.parse(localStorage.getItem("boveda:cb-sell-dismissed") ?? "[]")).toContain("once");
});
it("does not sign again when two status checks resolve after the first opened the review", async () => {
  const sale = { success: true, sell: { id: "race", toAddress: wallet, amount: "8.02", fiat: null } };
  const pending: Array<(v: typeof sale) => void> = [];
  m.status.mockImplementation(() => new Promise((resolve) => { pending.push(resolve); }));
  m.sign.mockImplementation(() => new Promise<string>(() => {}));
  render(<CoinbaseSell wallet={wallet} />);
  fireEvent(window, new Event("focus"));
  await waitFor(() => expect(pending.length).toBeGreaterThanOrEqual(2));
  pending[0]?.(sale);
  await waitFor(() => expect(m.sign).toHaveBeenCalledTimes(1));
  pending.slice(1).forEach((resolve) => resolve(sale));
  await new Promise((r) => setTimeout(r, 50));
  expect(m.sign).toHaveBeenCalledTimes(1);
});
it("replaces a long technical network error with a short plain message", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "err", toAddress: wallet, amount: "8.02", fiat: null } });
  m.sign.mockRejectedValue(new Error("La red rechazó la operación: Solana error #-32002; Decode this " + "X".repeat(300)));
  render(<CoinbaseSell wallet={wallet} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo completar el retiro. Revisa tu saldo antes de intentarlo de nuevo.");
});
it("sends on return with a progress bar and no confirmation button", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "auto", toAddress: wallet, amount: "4.75", fiat: null } });
  let finish: (sig: string) => void = () => {};
  m.sign.mockImplementation(() => new Promise<string>((resolve) => { finish = resolve; }));
  render(<CoinbaseSell wallet={wallet} />);
  expect(await screen.findByText("Enviando tu retiro a Coinbase…")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Progreso del retiro" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Confirmar retiro" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  finish("confirmed-signature");
  await screen.findByText("¡Listo! El dinero llegará a tu saldo de Coinbase.");
  expect(m.sign).toHaveBeenCalledTimes(1);
});
it("retries on its own while the account is still connecting", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "late", toAddress: wallet, amount: "4.75", fiat: null } });
  m.sign.mockRejectedValueOnce(Object.assign(new Error("Tu cuenta todavía se está conectando."), { name: "SignerNotReady" }));
  render(<CoinbaseSell wallet={wallet} />);
  await screen.findByText("¡Listo! El dinero llegará a tu saldo de Coinbase.");
  expect(m.sign).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("alert")).toBeNull();
});
it("never creates another payment after an uncertain broadcast failure", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "fail", toAddress: wallet, amount: "4.75", fiat: null } });
  m.sign.mockRejectedValueOnce(new Error("La red rechazó la operación"));
  render(<CoinbaseSell wallet={wallet} />);
  const retry = await screen.findByRole("button", { name: "Reintentar" });
  expect(m.sign).toHaveBeenCalledTimes(1);
  fireEvent.click(retry);
  await screen.findByText("¡Listo! El dinero llegará a tu saldo de Coinbase.");
  expect(m.sign).toHaveBeenCalledTimes(2);
});
it("automatically retries temporary preparation failure before requesting one signature", async () => {
  m.status.mockResolvedValue({ success: true, sell: { id: "prepare-retry", toAddress: wallet, amount: "4.75", fiat: null } });
  m.transfer.mockRejectedValueOnce(new Error("Failed to fetch"));
  render(<CoinbaseSell wallet={wallet} />);
  await waitFor(() => expect(screen.getByText("¡Listo! El dinero llegará a tu saldo de Coinbase.")).toBeInTheDocument(), { timeout: 2500 });
  expect(m.transfer).toHaveBeenCalledTimes(2);
  expect(m.sign).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
});
