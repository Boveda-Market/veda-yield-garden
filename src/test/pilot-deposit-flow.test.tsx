import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PilotDeposit } from "@/components/pilot-deposit";
import { FEE_WALLET } from "@/lib/fees";

const mocks = vi.hoisted(() => ({ prepare: vi.fn(), status: vi.fn(), sign: vi.fn(), rebalance: vi.fn() }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig<object>()), useQueryClient: () => ({ invalidateQueries: () => Promise.resolve() }), useQuery: () => ({ data: undefined }) }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: unknown }) => children, useRouter: () => null }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/components/gas-refill-card", () => ({ ActivationSheet: ({ open }: { open: boolean }) => (open ? <div role="dialog">activation</div> : null) }));
vi.mock("@/hooks/use-affiliate-report", () => ({ useAffiliateReport: () => async () => undefined }));
vi.mock("@/lib/gas-refill.functions", () => ({ prepareGasRefill: vi.fn() }));
vi.mock("@/lib/rebalance.functions", () => ({ prepareRealRebalance: mocks.rebalance }));
vi.mock("@/lib/pilot-deposit.functions", () => ({ preparePilotDeposit: mocks.prepare, pilotDepositStatus: mocks.status }));
vi.mock("@/lib/journey-analytics.functions", () => ({ recordJourneyObservation: vi.fn().mockResolvedValue({ ok: false }) }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ walletAddress: FEE_WALLET, signAndSend: mocks.sign }) }));
afterEach(cleanup);
beforeEach(() => { vi.resetAllMocks(); mocks.prepare.mockResolvedValue({ success: true, prepared: { transaction: "AQID" } }); mocks.sign.mockResolvedValue("signature"); mocks.status.mockResolvedValue({ status: "confirmed" }); });

describe("selectable Real deposit review", () => {
  it("keeps authorization disabled until the pending quote and permissions are ready", async () => {
    const view = render(<PilotDeposit vaultId="btc" amount="10" disabled confirmLabel="Autorizar depósito" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
    view.rerender(<PilotDeposit vaultId="btc" amount="10" confirmLabel="Autorizar depósito" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Autorizar depósito" }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledExactlyOnceWith({ data: { wallet: FEE_WALLET, vaultId: "btc", amount: "10" } });
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("prepares the reviewed 5,000 USDC and signs only after simulation succeeds", async () => {
    render(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "sol", amount: "5000" } });
    expect(mocks.sign).toHaveBeenCalledWith(new Uint8Array([1, 2, 3]));
  });
  it("never prepares or signs until the user taps confirm", async () => {
    const view = render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    view.rerender(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    expect(screen.getByRole("button", { name: /depositar/i })).toBeEnabled();
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("does not sign when the fresh simulation rejects a 5,000 USDC deposit", async () => {
    mocks.prepare.mockResolvedValue({ success: false, message: "Saldo insuficiente." });
    render(<PilotDeposit vaultId="sol" amount="5000" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("opens the activation popup instead of a guarantee box when the account lacks reserve", async () => {
    mocks.prepare.mockResolvedValue({ success: false, stage: "reserve", message: "reserve" });
    render(<PilotDeposit vaultId="gta6" amount="2" usdc={2_000_000n} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("dialog");
    expect(screen.queryByText(/garantía/i)).toBeNull();
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("cannot authorize an amount above 5,000 USDC", () => {
    render(<PilotDeposit vaultId="sol" amount="5000.000001" onBusyChange={() => {}} />);
    expect(screen.getByRole("button", { name: /depositar/i })).toBeDisabled();
  });
  it("passes MET deposits to the wallet and checks confirmation automatically", async () => {
    render(<PilotDeposit vaultId="met" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.prepare).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, vaultId: "met", amount: "1" } });
    expect(mocks.sign).toHaveBeenCalledWith(new Uint8Array([1, 2, 3]));
    expect(mocks.status).toHaveBeenCalledWith({ data: { signature: "signature" } });
  });
  it("never checks a sent transaction when Privy rejects the signature", async () => {
    mocks.sign.mockRejectedValue(new Error("User rejected"));
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(mocks.status).not.toHaveBeenCalled();
  });
  it("does not report a confirmed deposit when the network rejects it", async () => {
    mocks.status.mockResolvedValue({ status: "failed" });
    render(<PilotDeposit vaultId="sol" amount="1" onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByRole("alert");
    expect(screen.queryByText("Depósito confirmado en la red (confirmado).")).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("re-centres an out-of-range vault first, then deposits the new dollars", async () => {
    const pos = "7bKZXfDvsMEoFnRy8SdCZGBvUEyjzw3HKoce5rr4UH4R";
    mocks.prepare.mockResolvedValueOnce({ success: false, outOfRange: true, message: "fuera" }).mockResolvedValueOnce({ success: true, prepared: { transaction: "AQID" } });
    mocks.rebalance.mockResolvedValue({ success: true, prepared: { transaction: "BAUG" } });
    render(<PilotDeposit vaultId="dcty" amount="5" position={pos} onBusyChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /depositar/i }));
    await screen.findByText("Depósito confirmado en la red (confirmado).");
    expect(mocks.rebalance).toHaveBeenCalledWith({ data: { wallet: FEE_WALLET, position: pos, vaultId: "dcty", prepare: true } });
    expect(mocks.sign).toHaveBeenNthCalledWith(1, new Uint8Array([4, 5, 6]));
    expect(mocks.sign).toHaveBeenNthCalledWith(2, new Uint8Array([1, 2, 3]));
  });
});
