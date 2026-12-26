import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children?: import("react").ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: undefined, isError: false }), useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ authenticated: true, ready: true, userId: "account-a", externalWallet: false, walletAddress: "W1", buyUsdc: vi.fn(), login: vi.fn() }) }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: vi.fn(async () => ({ success: false, error: "test" })) }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({
  startCoinbaseBuy: vi.fn(async () => ({ success: false, error: "test" })),
  coinbaseOnrampStatus: vi.fn(async () => ({ done: false })),
  recordCoinbaseOnramp: vi.fn(async () => ({})),
}));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
const navigation = vi.hoisted(() => vi.fn());
vi.mock("@/lib/coinbase-navigation", () => ({ navigateToCoinbase: navigation }));
const incoming = vi.hoisted(() => ({ pending: true, cancel: vi.fn(), start: vi.fn() }));
vi.mock("@/lib/incoming-deposit.functions", () => ({
  incomingDepositQuote: vi.fn(), startIncomingDeposit: incoming.start, incomingDepositStatus: vi.fn(),
  resumeIncomingDeposit: vi.fn(async () => incoming.pending ? [{ id: "one", source: "venmo", closed: false, credited: false, status: "waiting", deposit_address: "11111111111111111111111111111111", deposit_amount: "25", settle_amount: "24.5", expires_at: new Date(Date.now() + 900_000).toISOString() }] : []),
  cancelIncomingDeposit: incoming.cancel,
}));
vi.mock("@/components/telegram-alerts", () => ({ TelegramAlerts: () => null }));

import { BuyUsdc } from "@/components/buy-usdc";
import { peekResumePlay } from "@/lib/resume-deposit";
import { FirstDepositSteps } from "@/components/first-deposit-steps";
import { startCoinbaseBuy } from "@/lib/coinbase-offramp.functions";
import { getRealWallet } from "@/lib/solana.functions";
import { VAULTS } from "@/lib/vaults";
import { canContinueCoinbaseDeposit } from "@/lib/deposit-funding";

const track = vi.fn<(event: string, properties?: Record<string, unknown>) => string | null>(() => null);
beforeEach(() => { sessionStorage.clear(); track.mockClear(); navigation.mockClear(); window.__lovableEvents = { track }; vi.spyOn(window, "open").mockReturnValue(null); });
afterEach(() => { cleanup(); delete window.__lovableEvents; vi.restoreAllMocks(); });

/** The «Depositar USDC» sheet must lead with the direct Coinbase purchase, clearly recommended. */
describe("deposit USDC sheet", () => {
  it("keeps fixed-amount shortcuts for a wallet with zero USDC", () => {
    const vault = VAULTS.find((v) => v.id === "btc")!;
    const setAmount = vi.fn();
    render(<FirstDepositSteps vault={vault} amount="5" available={0n} reserve={3_800_000n} setAmount={setAmount} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "$20" }));
    expect(setAmount).toHaveBeenCalledExactlyOnceWith("20");
  });
  it("uses the same reserved percentage calculation in the funding card", () => {
    const vault = VAULTS.find((v) => v.id === "btc")!;
    const setAmount = vi.fn();
    render(<FirstDepositSteps vault={vault} amount="25" available={20_000_000n} reserve={3_800_000n} setAmount={setAmount} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "50%" }));
    expect(setAmount).toHaveBeenCalledExactlyOnceWith("8.1");
  });
  it("saves continuation only after a successful Coinbase checkout, bound to the same account and wallet", async () => {
    vi.mocked(getRealWallet).mockResolvedValueOnce({ success: true, data: { sol: "0", usdc: "0.59" } } as Awaited<ReturnType<typeof getRealWallet>>);
    vi.mocked(startCoinbaseBuy).mockResolvedValueOnce({ success: true, url: "https://pay.coinbase.com/test-buy" });
    render(<BuyUsdc fundingTotalMicro={8_800_000n} resume={{ vaultId: "btc", amount: "5" }} />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ }));
    await waitFor(() => expect(navigation).toHaveBeenCalledWith("https://pay.coinbase.com/test-buy"));
    expect(canContinueCoinbaseDeposit("account-a", "W1", "btc", "5")).toBe(true);
  });
  it("opens the USDC methods directly from the first deposit Continue button", async () => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    render(<FirstDepositSteps vault={vault} amount="20" setAmount={vi.fn()} reserve={3_920_000n} onClose={vi.fn()} />);
    expect(screen.getByText("$23.92", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^Continuar$/ }));
    expect(await screen.findByRole("button", { name: /^Coinbase.*Recomendado/ })).toBeVisible();
    expect(screen.getByRole("button", { name: /Transferir desde otra app/ })).toBeVisible();
    expect(screen.queryByText("Añade $23.92 a tu billetera")).not.toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
  });
  it("quotes the intent with $0.59 available and sends only the rounded shortfall to Coinbase", async () => {
    const vault = VAULTS.find((v) => v.id === "btc")!;
    vi.mocked(getRealWallet).mockResolvedValueOnce({ success: true, data: { sol: "0", usdc: "0.59" } } as Awaited<ReturnType<typeof getRealWallet>>);
    vi.mocked(startCoinbaseBuy).mockClear();
    render(<FirstDepositSteps vault={vault} amount="5" available={590_000n} reserve={3_800_000n} setAmount={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText("$8.80", { exact: true })).toBeVisible();
    expect(screen.getByText("$9.00", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^Continuar$/ }));
    fireEvent.click(await screen.findByRole("button", { name: /^Coinbase.*Recomendado/ }));
    await screen.findByRole("alert");
    expect(startCoinbaseBuy).toHaveBeenCalledExactlyOnceWith({ data: { wallet: "W1", asset: "USDC", origin: window.location.origin, amountUsd: 9 } });
  });
  it("Back returns to all methods, preserves Venmo and reopens the same address without creating or cancelling an order", async () => {
    incoming.pending = true;
    incoming.cancel.mockClear(); incoming.start.mockClear();
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Venmo.*Dirección lista/ }));
    await screen.findByText("11111111111111111111111111111111");
    expect(track).toHaveBeenCalledWith("project.deposit_method_selected", { method: "transfer", list: "methods" });
    expect(track.mock.calls.filter(([name]) => name === "project.venmo_quote_resumed")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar método de depósito" }));
    expect(await screen.findByRole("button", { name: /Coinbase.*Recomendado/ })).toBeEnabled();
    expect(track).toHaveBeenCalledWith("project.deposit_list_returned", { source: "venmo", list: "methods", control: "back" });
    expect(incoming.cancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Venmo.*Dirección lista/ }));
    await screen.findByText("11111111111111111111111111111111");
    expect(incoming.start).not.toHaveBeenCalled();
    expect(track.mock.calls.filter(([name]) => name === "project.venmo_quote_resumed")).toHaveLength(2);
    const returns = track.mock.calls.filter(([name]) => name === "project.deposit_list_returned").length;
    fireEvent.click(screen.getByRole("button", { name: "Cambiar método de depósito" }));
    expect(track.mock.calls.filter(([name]) => name === "project.deposit_list_returned")).toHaveLength(returns + 1);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    fireEvent.click(await screen.findByRole("button", { name: /Depositar USDC/ }));
    expect(screen.getByRole("button", { name: /Coinbase.*Recomendado/ })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Venmo.*Dirección lista/ }));
    await screen.findByText("11111111111111111111111111111111");
    expect(incoming.cancel).not.toHaveBeenCalled();
    expect(incoming.start).not.toHaveBeenCalled();
  });
  it.each([
    ["Coinbase", "coinbase"], ["Apple Pay", "apple_pay"], ["PayPal", "paypal"], ["Tarjeta", "card"],
  ])("measures selection of %s independently of checkout success", async (label, method) => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    if (method === "coinbase") { fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ })); }
    else fireEvent.click(screen.getByRole("button", { name: label }));
    expect(track).toHaveBeenCalledExactlyOnceWith("project.deposit_method_selected", { method, list: "methods" });
    await screen.findByRole("alert");
  });
  it("opens Coinbase USDC checkout directly with the selected amount and no coin menu", async () => {
    vi.mocked(getRealWallet).mockResolvedValueOnce({ success: true, data: { sol: "0", usdc: "0" } } as Awaited<ReturnType<typeof getRealWallet>>);
    vi.mocked(startCoinbaseBuy).mockClear();
    render(<BuyUsdc needMicro={28_920_000n} resume={{ vaultId: "btc", amount: "20" }} />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ }));
    await screen.findByRole("alert");
    expect(startCoinbaseBuy).toHaveBeenCalledExactlyOnceWith({ data: { wallet: "W1", asset: "USDC", origin: window.location.origin, amountUsd: 28.92 } });
    expect(window.open).not.toHaveBeenCalled();
    expect(navigation).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /Comprar Bitcoin|Comprar TRUMP|Comprar USDC/ })).not.toBeInTheDocument();
  });
  it("navigates to a successful Coinbase checkout once without opening another tab", async () => {
    vi.mocked(getRealWallet).mockResolvedValueOnce({ success: true, data: { sol: "0", usdc: "0" } } as Awaited<ReturnType<typeof getRealWallet>>);
    vi.mocked(startCoinbaseBuy).mockResolvedValueOnce({ success: true, url: "https://pay.coinbase.com/test-buy" });
    render(<BuyUsdc needMicro={20_000_000n} />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ }));
    await waitFor(() => expect(navigation).toHaveBeenCalledExactlyOnceWith("https://pay.coinbase.com/test-buy"));
    expect(window.open).not.toHaveBeenCalled();
  });
  it("opens only Coinbase for a guided play and saves amount, baseline and new-side return", async () => {
    localStorage.clear();
    vi.mocked(getRealWallet).mockResolvedValueOnce({ success: true, data: { sol: "0", usdc: "2" } } as Awaited<ReturnType<typeof getRealWallet>>);
    vi.mocked(startCoinbaseBuy).mockClear();
    vi.mocked(startCoinbaseBuy).mockResolvedValueOnce({ success: true, url: "https://pay.coinbase.com/test-play" });
    render(<BuyUsdc coinbaseOnly label="Comprar USDC con Coinbase" fundingTotalMicro={20_500_000n} resumePlay={{ market: "BTC", window: "5m", side: "up", amount: "20", chooseNewSide: true, followLiveRound: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "Comprar USDC con Coinbase" }));
    await waitFor(() => expect(navigation).toHaveBeenCalledWith("https://pay.coinbase.com/test-play"));
    expect(startCoinbaseBuy).toHaveBeenCalledWith({ data: { wallet: "W1", asset: "USDC", origin: window.location.origin, amountUsd: 21, receiveExact: true } });
    expect(peekResumePlay()).toMatchObject({ amount: "20", baseline: "2000000", chooseNewSide: true });
    expect(screen.queryByRole("dialog")).toBeNull(); expect(screen.queryByText(/MoonPay/)).toBeNull();
    expect(window.open).not.toHaveBeenCalled();
  });
  it("puts Coinbase first and marked recommended, with the transfer option below", () => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar USDC/ }));
    const cards = screen.getAllByRole("button").map((el) => el.textContent ?? "").filter((t) => t.trim().length > 0);
    const coinbase = cards.findIndex((t) => t.includes("Coinbase") && t.includes("Recomendado"));
    const transfer = cards.findIndex((t) => t.includes("Transferir desde otra app"));
    expect(coinbase).toBeGreaterThanOrEqual(0);
    expect(transfer).toBeGreaterThanOrEqual(0);
    expect(coinbase).toBeLessThan(transfer);
    expect(cards[coinbase]).toContain("Recomendado");
  });
});
