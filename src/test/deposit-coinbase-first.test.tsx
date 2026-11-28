import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "W1", buyUsdc: vi.fn(), login: vi.fn() }) }));
vi.mock("@/lib/solana.functions", () => ({ getRealWallet: vi.fn(async () => ({ success: false, error: "test" })) }));
vi.mock("@/lib/coinbase-offramp.functions", () => ({
  startCoinbaseBuy: vi.fn(async () => ({ success: false, error: "test" })),
  coinbaseOnrampStatus: vi.fn(async () => ({ done: false })),
  recordCoinbaseOnramp: vi.fn(async () => ({})),
}));
vi.mock("@/components/idle-logout", () => ({ holdSessionForExternalFlow: () => () => {} }));

import { BuyUsdc } from "@/components/buy-usdc";

afterEach(cleanup);

/** The «Depositar dólares» sheet must lead with the direct Coinbase purchase, clearly recommended. */
describe("deposit dollars sheet", () => {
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
