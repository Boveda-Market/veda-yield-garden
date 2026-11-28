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
const incoming = vi.hoisted(() => ({ pending: true }));
vi.mock("@/lib/incoming-deposit.functions", () => ({
  incomingDepositQuote: vi.fn(), startIncomingDeposit: vi.fn(), incomingDepositStatus: vi.fn(),
  resumeIncomingDeposit: vi.fn(async () => incoming.pending ? { id: "one", source: "venmo", closed: false, credited: false, status: "waiting", deposit_address: "11111111111111111111111111111111", deposit_amount: "25", settle_amount: "24.5", expires_at: new Date(Date.now() + 900_000).toISOString() } : null),
  cancelIncomingDeposit: vi.fn(async () => { incoming.pending = false; return { cancelled: true }; }),
}));
vi.mock("@/components/telegram-alerts", () => ({ TelegramAlerts: () => null }));

import { BuyUsdc } from "@/components/buy-usdc";

afterEach(cleanup);

/** The «Depositar dólares» sheet must lead with the direct Coinbase purchase, clearly recommended. */
describe("deposit dollars sheet", () => {
  it("returns to all methods after cancellation and never forces Venmo after closing and reopening", async () => {
    incoming.pending = true;
    render(<BuyUsdc />);
    fireEvent.click(screen.getByRole("button", { name: /Depositar dólares/ }));
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar cotización y cambiar de método" }));
    fireEvent.click(screen.getByRole("button", { name: "No he enviado dinero: cancelar" }));
    expect(await screen.findByRole("button", { name: /Coinbase.*Recomendado/ })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    fireEvent.click(await screen.findByRole("button", { name: /Depositar dólares/ }));
    fireEvent.click(screen.getByRole("button", { name: /Transferir desde otra app/ }));
    expect(await screen.findByRole("button", { name: /^Coinbase Dólares$/ })).toBeEnabled();
    expect(screen.queryByText("Esperando la transferencia…")).not.toBeInTheDocument();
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
