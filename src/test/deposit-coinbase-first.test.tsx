import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children?: import("react").ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: undefined, isError: false }), useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "W1", buyUsdc: vi.fn(), login: vi.fn() }) }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: vi.fn(async () => ({ success: false, error: "test" })) }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({
  startCoinbaseBuy: vi.fn(async () => ({ success: false, error: "test" })),
  coinbaseOnrampStatus: vi.fn(async () => ({ done: false })),
  recordCoinbaseOnramp: vi.fn(async () => ({})),
}));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));
const incoming = vi.hoisted(() => ({ pending: true, cancel: vi.fn(), start: vi.fn() }));
vi.mock("@/lib/incoming-deposit.functions", () => ({
  incomingDepositQuote: vi.fn(), startIncomingDeposit: incoming.start, incomingDepositStatus: vi.fn(),
  resumeIncomingDeposit: vi.fn(async () => incoming.pending ? [{ id: "one", source: "venmo", closed: false, credited: false, status: "waiting", deposit_address: "11111111111111111111111111111111", deposit_amount: "25", settle_amount: "24.5", expires_at: new Date(Date.now() + 900_000).toISOString() }] : []),
  cancelIncomingDeposit: incoming.cancel,
}));
vi.mock("@/components/telegram-alerts", () => ({ TelegramAlerts: () => null }));

import { BuyUsdc } from "@/components/buy-usdc";
import { FirstDepositSteps } from "@/components/first-deposit-steps";
import { VAULTS } from "@/lib/vaults";

const track = vi.fn<(event: string, properties?: Record<string, unknown>) => string | null>(() => null);
beforeEach(() => { track.mockClear(); window.__lovableEvents = { track }; vi.spyOn(window, "open").mockReturnValue(null); });
afterEach(() => { cleanup(); delete window.__lovableEvents; vi.restoreAllMocks(); });

/** The «Depositar dólares» sheet must lead with the direct Coinbase purchase, clearly recommended. */
describe("deposit dollars sheet", () => {
  it("opens the USDC methods directly from the first deposit Continue button", async () => {
    const vault = VAULTS.find((v) => v.id === "btc");
    if (!vault) throw new Error("Missing Bitcoin vault");
    render(<FirstDepositSteps vault={vault} amount="20" setAmount={vi.fn()} fee={5_000_000n} reserve={3_920_000n} onClose={vi.fn()} />);
    expect(screen.getByText("$28.92", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^Continuar$/ }));
    expect(await screen.findByRole("button", { name: /^Coinbase.*Recomendado/ })).toBeVisible();
    expect(screen.getByRole("button", { name: /Transferir desde otra app/ })).toBeVisible();
    expect(screen.queryByText("Añade $28.92 a tu billetera")).not.toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
  });
  it("Back returns to all methods, preserves Venmo and reopens the same address without creating or cancelling an order", async () => {
    incoming.pending = true;
    incoming.cancel.mockClear(); incoming.start.mockClear();
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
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
    fireEvent.click(await screen.findByRole("button", { name: /Depositar dólares/ }));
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
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    if (method === "coinbase") { fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ })); expect(track).not.toHaveBeenCalled(); fireEvent.click(screen.getByRole("button", { name: /^Comprar dólares/ })); }
    else fireEvent.click(screen.getByRole("button", { name: label }));
    expect(track).toHaveBeenCalledExactlyOnceWith("project.deposit_method_selected", { method, list: "methods" });
    await screen.findByRole("alert");
  });
  it("keeps the Coinbase menu to the purchase, the guide and the transfer, with no duplicate Coinbase card", () => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ }));
    expect(screen.getByRole("button", { name: /^Comprar dólares/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Traes cbBTC o TRUMP/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Enviar dólares desde mi Coinbase/ })).toBeEnabled();
    expect(screen.queryByText("Elige cómo traer tu dinero")).toBeNull();
  });
  it("orders the Coinbase menu: dollars, Bitcoin, TRUMP, the cbBTC/TRUMP guide, then the transfer", () => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Coinbase.*Recomendado/ }));
    const grid = screen.getByRole("button", { name: /Traes cbBTC o TRUMP/ }).closest("div.grid");
    const cards = Array.from(grid?.children ?? []).map((el) => el.textContent ?? "").filter((t) => t.trim().length > 0);
    const buy = cards.findIndex((t) => t.startsWith("Comprar dólares"));
    const btc = cards.findIndex((t) => t.startsWith("Comprar Bitcoin (cbBTC)"));
    const trump = cards.findIndex((t) => t.startsWith("Comprar TRUMP"));
    const coins = cards.findIndex((t) => t.includes("Traes cbBTC o TRUMP"));
    const send = cards.findIndex((t) => t.includes("Enviar dólares desde mi Coinbase"));
    expect([buy, btc, trump, coins, send]).toEqual([0, 1, 2, 3, 4]);
    expect(cards).toHaveLength(5);
    const logo = screen.getByRole("button", { name: /^Comprar dólares/ }).querySelector("img");
    expect(logo?.getAttribute("src")).toBe("/brands/coinbase.svg");
    expect(screen.getByRole("button", { name: /Cambiar método de depósito/ })).toBeEnabled();
  });
  it("puts Coinbase first and marked recommended, with the transfer option below", () => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    const cards = screen.getAllByRole("button").map((el) => el.textContent ?? "").filter((t) => t.trim().length > 0);
    const coinbase = cards.findIndex((t) => t.includes("Coinbase") && t.includes("Recomendado"));
    const transfer = cards.findIndex((t) => t.includes("Transferir desde otra app"));
    expect(coinbase).toBeGreaterThanOrEqual(0);
    expect(transfer).toBeGreaterThanOrEqual(0);
    expect(coinbase).toBeLessThan(transfer);
    expect(cards[coinbase]).toContain("Recomendado");
  });
});
