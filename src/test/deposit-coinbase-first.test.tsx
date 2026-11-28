import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children?: import("react").ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "W1", buyUsdc: vi.fn(), login: vi.fn() }) }));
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
  resumeIncomingDeposit: vi.fn(async () => incoming.pending ? { id: "one", source: "venmo", closed: false, credited: false, status: "waiting", deposit_address: "11111111111111111111111111111111", deposit_amount: "25", settle_amount: "24.5", expires_at: new Date(Date.now() + 900_000).toISOString() } : null),
  cancelIncomingDeposit: incoming.cancel,
}));
vi.mock("@/components/telegram-alerts", () => ({ TelegramAlerts: () => null }));

import { BuyUsdc } from "@/components/buy-usdc";

afterEach(cleanup);

/** The «Depositar dólares» sheet must lead with the direct Coinbase purchase, clearly recommended. */
describe("deposit dollars sheet", () => {
  it("Entendido returns to all methods, preserves Venmo and reopens the same address without creating or cancelling an order", async () => {
    incoming.pending = true;
    incoming.cancel.mockClear(); incoming.start.mockClear();
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    await screen.findByText("11111111111111111111111111111111");
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect(await screen.findByRole("button", { name: /Coinbase.*Recomendado/ })).toBeEnabled();
    expect(incoming.cancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    await screen.findByText("11111111111111111111111111111111");
    expect(incoming.start).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    fireEvent.click(await screen.findByRole("button", { name: /Depositar dólares/ }));
    expect(screen.getByRole("button", { name: /Coinbase.*Recomendado/ })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    await screen.findByText("11111111111111111111111111111111");
    expect(incoming.cancel).not.toHaveBeenCalled();
    expect(incoming.start).not.toHaveBeenCalled();
  });
  it("puts Coinbase first and marked recommended, with the transfer option below", () => {
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    const cards = screen.getAllByRole("button").map((el) => el.textContent ?? "").filter((t) => t.trim().length > 0);
    const coinbase = cards.findIndex((t) => t.includes("Coinbase") && t.includes("USDC"));
    const transfer = cards.findIndex((t) => t.includes("Transferir desde otra app"));
    expect(coinbase).toBeGreaterThanOrEqual(0);
    expect(transfer).toBeGreaterThanOrEqual(0);
    expect(coinbase).toBeLessThan(transfer);
    expect(cards[coinbase]).toContain("Recomendado");
  });
});
