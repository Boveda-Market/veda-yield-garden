import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", async (orig) => ({ ...(await orig<object>()), useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: ({ children }: { children?: import("react").ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn(), getQueryData: () => undefined }) }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ authenticated: true, ready: true, walletAddress: "W1", login: vi.fn() }) }));

const ENTRY = {
  id: "e1", source: "venmo", status: "pending", closed: false, credited: false,
  deposit_address: "4fax", deposit_amount: "25", settle_amount: "24.53", settle_hash: "",
  expires_at: new Date(Date.now() + 9 * 60_000).toISOString(),
};
vi.mock("@/lib/incoming-deposit.functions", () => ({
  cancelIncomingDeposit: vi.fn(async () => ({ cancelled: true })),
  incomingDepositQuote: vi.fn(async () => ({ settleAmount: "24.53", expiresAt: new Date(Date.now() + 60_000).toISOString() })),
  incomingDepositStatus: vi.fn(async () => ENTRY),
  resumeIncomingDeposit: vi.fn(async () => ENTRY),
  startIncomingDeposit: vi.fn(async () => ENTRY),
}));

import { IncomingFunds } from "@/components/incoming-funds";

afterEach(cleanup);

/** A pending reception must never be a dead end: the person can go back to the other deposit options. */
describe("pending transfer screen", () => {
  it("requires cancellation confirmation before changing the deposit method", async () => {
    const onBackToOptions = vi.fn();
    render(<IncomingFunds onClose={vi.fn()} onBackToOptions={onBackToOptions} />);
    const back = await screen.findByRole("button", { name: "Cambiar método de depósito" });
    fireEvent.click(back);
    expect(onBackToOptions).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "No he enviado dinero: cancelar" }));
    await waitFor(() => expect(onBackToOptions).toHaveBeenCalledTimes(1));
  });

  it("keeps the screen usable when the caller offers no way back", async () => {
    render(<IncomingFunds onClose={vi.fn()} />);
    await waitFor(() => expect(screen.getByText(/Esperando la transferencia/)).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Cambiar método de depósito" })).not.toBeInTheDocument();
  });
});
