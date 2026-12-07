import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children?: import("react").ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", async (orig) => ({ ...(await orig<object>()), useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "W1", login: vi.fn() }) }));

const ENTRY = {
  id: "e1", source: "venmo", status: "pending", closed: false, credited: false,
  deposit_address: "4fax", deposit_amount: "25", settle_amount: "24.53", settle_hash: "",
  expires_at: new Date(Date.now() + 9 * 60_000).toISOString(),
};
vi.mock("@/lib/incoming-deposit.functions", () => ({
  cancelIncomingDeposit: vi.fn(async () => ({ cancelled: true })),
  incomingDepositQuote: vi.fn(async () => ({ settleAmount: "24.53", expiresAt: new Date(Date.now() + 60_000).toISOString() })),
  incomingDepositStatus: vi.fn(async () => ENTRY),
  resumeIncomingDeposit: vi.fn(async () => [ENTRY]),
  startIncomingDeposit: vi.fn(async () => ENTRY),
}));

import { IncomingFunds } from "@/components/incoming-funds";

afterEach(cleanup);

/** A pending reception must never be a dead end: the person can go back to the other deposit options. */
describe("pending transfer screen", () => {
  it("returns directly to deposit methods without cancelling the pending reception", async () => {
    const onBackToOptions = vi.fn();
    render(<IncomingFunds onClose={vi.fn()} onBackToOptions={onBackToOptions} />);
    fireEvent.click(await screen.findByRole("button", { name: /Venmo/ }));
    const back = await screen.findByRole("button", { name: "Cambiar método de depósito" });
    fireEvent.click(back);
    await waitFor(() => expect(onBackToOptions).toHaveBeenCalledTimes(1));
  });

  it("returns to the source menu without cancelling when the caller offers no outer menu", async () => {
    render(<IncomingFunds onClose={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Venmo/ }));
    await waitFor(() => expect(screen.getByText(/Esperando la transferencia/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Cambiar origen" }));
    expect(screen.getByRole("button", { name: /PayPal/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Venmo.*Dirección lista/ })).toBeEnabled();
  });
});
