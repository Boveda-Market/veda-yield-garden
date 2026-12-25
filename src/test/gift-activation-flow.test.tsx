import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const mock = vi.hoisted(() => ({
  authenticated: false,
  login: vi.fn(),
  sign: vi.fn(),
  navigate: vi.fn(),
  invalidate: vi.fn(),
  lookup: vi.fn(),
  resume: vi.fn(),
  claim: vi.fn(),
  confirm: vi.fn(),
  deposit: vi.fn(),
  status: vi.fn(),
}));
// Google/email accounts in these flows never see the own-wallet activation card.
vi.mock("@/components/advanced-activation", () => ({ ActivationSheet: () => null, useActivationGate: () => ({ open: false, done: () => {} }) }));
vi.mock("@tanstack/react-router", () => ({
  ClientOnly: ({ children }: { children: ReactNode }) => children,
  Link: ({ children }: { children: ReactNode }) => children,
  useNavigate: () => mock.navigate,
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mock.invalidate }),
}));
vi.mock("@/components/session-host", () => ({
  HostedSession: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/hooks/use-boveda-session", () => ({
  useBovedaSession: () => ({
    ready: true,
    authenticated: mock.authenticated,
    walletAddress: mock.authenticated ? "friend-wallet" : null,
    creatingWallet: false,
    tradeBlock: null,
    login: mock.login,
    signAndSend: mock.sign,
  }),
}));
vi.mock("@/lib/vault-gifts.functions", () => ({
  getVaultGiftByToken: mock.lookup,
  resumeVaultGiftClaim: mock.resume,
  prepareVaultGiftClaim: mock.claim,
  confirmVaultGiftClaim: mock.confirm,
}));
vi.mock("@/lib/pilot-deposit.functions", () => ({
  preparePilotDeposit: mock.deposit,
  pilotDepositStatus: mock.status,
}));
vi.mock("@/components/action-success", () => ({
  ActionSuccess: ({ title, onClose }: { title: string; onClose: () => void }) => (
    <div role="status">
      {title}
      <button onClick={onClose}>Ver mi Portafolio</button>
    </div>
  ),
}));
import { GiftClaimPage } from "@/components/gift-claim";
beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  mock.authenticated = false;
  mock.resume.mockResolvedValue(null);
  window.history.replaceState({}, "", `/regalo#c=${"a".repeat(43)}`);
  mock.lookup.mockResolvedValue({
    state: "pending",
    vaultId: "btc",
    amountMicro: "10000000",
    senderName: "Ángel",
    message: "Un regalo",
  });
  mock.claim.mockResolvedValue({
    transaction: [1],
    signature: "claim-signature",
    vaultId: "btc",
    amountMicro: "10000000",
  });
  mock.confirm.mockResolvedValue({ state: "confirmed" });
  mock.deposit.mockResolvedValue({ success: true, prepared: { transaction: btoa("deposit") } });
  mock.status.mockResolvedValue({ status: "confirmed" });
  mock.sign.mockResolvedValue("deposit-signature");
});
afterEach(cleanup);
describe("recipient gift journey", () => {
  it.each(["btc", "trump", "nvda"])("resumes a received %s gift after losing tab progress, without receiving it twice", async (vaultId) => {
    mock.authenticated = true;
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId, amountMicro: "10000000", senderName: "Ángel", message: "Un regalo" });
    mock.resume.mockResolvedValue({ wallet: "friend-wallet", vaultId, amountMicro: "10000000", claimSignature: "claim-signature", claimConfirmed: true, recoveredClaim: true });
    render(<GiftClaimPage />);
    const activate = await screen.findByRole("button", { name: "Continuar y activar mi Bóveda" });
    await waitFor(() => expect(activate).toBeEnabled());
    expect(mock.claim).not.toHaveBeenCalled();
    expect(mock.deposit).not.toHaveBeenCalled();
    fireEvent.click(activate);
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.deposit).toHaveBeenCalledWith({ data: { wallet: "friend-wallet", vaultId, amount: "10" } });
    expect(mock.sign).toHaveBeenCalledTimes(1);
  });
  it("shows login for a claimed gift before verifying the returning recipient", async () => {
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "" });
    render(<GiftClaimPage />);
    await screen.findByRole("button", { name: "Continuar con Google" });
    expect(mock.resume).not.toHaveBeenCalled();
  });
  it("does not give another account access to a claimed gift", async () => {
    mock.authenticated = true;
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "" });
    render(<GiftClaimPage />);
    await screen.findByText("Este regalo ya fue reclamado.");
    expect(mock.deposit).not.toHaveBeenCalled();
    expect(mock.sign).not.toHaveBeenCalled();
  });
  it("retains an uncertain deposit when recovering the claim", async () => {
    mock.authenticated = true;
    sessionStorage.setItem(`boveda:gift-activation:friend-wallet:${"a".repeat(43)}`, JSON.stringify({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature", depositAttempted: true }));
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "" });
    mock.resume.mockResolvedValue({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature", claimConfirmed: true, recoveredClaim: true });
    render(<GiftClaimPage />);
    const activate = await screen.findByRole("button", { name: "Continuar y activar mi Bóveda" });
    await waitFor(() => expect(activate).toBeEnabled());
    fireEvent.click(activate);
    await screen.findByText("No pudimos verificar la última autorización. Revisa tu Billetera antes de volver a depositar.");
    expect(mock.deposit).not.toHaveBeenCalled();
    expect(mock.sign).not.toHaveBeenCalled();
  });
  it("keeps the recovered-vault safeguard even with a claim-only local journal", async () => {
    mock.authenticated = true;
    sessionStorage.setItem(`boveda:gift-activation:friend-wallet:${"a".repeat(43)}`, JSON.stringify({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature" }));
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "" });
    mock.resume.mockResolvedValue({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature", claimConfirmed: true, recoveredClaim: true });
    mock.deposit.mockResolvedValue({ success: false, existingPosition: "already-open" });
    render(<GiftClaimPage />);
    const activate = await screen.findByRole("button", { name: "Continuar y activar mi Bóveda" });
    await waitFor(() => expect(activate).toBeEnabled());
    fireEvent.click(activate);
    await screen.findByText("No pudimos verificar la última autorización. Revisa tu Billetera antes de volver a depositar.");
    expect(mock.deposit).toHaveBeenCalledTimes(1);
    expect(mock.sign).not.toHaveBeenCalled();
  });
  it("checks a saved deposit receipt instead of signing the gift again", async () => {
    mock.authenticated = true;
    sessionStorage.setItem(`boveda:gift-activation:friend-wallet:${"a".repeat(43)}`, JSON.stringify({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature", depositAttempted: true, depositSignature: "previous-deposit" }));
    mock.lookup.mockResolvedValue({ state: "claimed", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "" });
    mock.resume.mockResolvedValue({ wallet: "friend-wallet", vaultId: "btc", amountMicro: "10000000", claimSignature: "claim-signature", claimConfirmed: true, recoveredClaim: true });
    render(<GiftClaimPage />);
    const activate = await screen.findByRole("button", { name: "Continuar y activar mi Bóveda" });
    await waitFor(() => expect(activate).toBeEnabled());
    fireEvent.click(activate);
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.status).toHaveBeenCalledWith({ data: { signature: "previous-deposit" } });
    expect(mock.deposit).not.toHaveBeenCalled();
    expect(mock.sign).not.toHaveBeenCalled();
  });
  it("waits for sign-in, then separates receiving and activating into two intentional actions", async () => {
    const view = render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuar con Google" }));
    expect(mock.login).toHaveBeenCalledWith("google");
    expect(mock.claim).not.toHaveBeenCalled();
    mock.authenticated = true;
    view.rerender(<GiftClaimPage />);
    const receive = await screen.findByRole("button", { name: "Recibir mi regalo" });
    expect(mock.claim).not.toHaveBeenCalled();
    fireEvent.click(receive);
    await screen.findByText("¡Regalo de $10.00 recibido!");
    expect(mock.claim).toHaveBeenCalledTimes(1);
    expect(mock.deposit).not.toHaveBeenCalled();
    expect(mock.sign).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("progressbar", { name: "Reclamo completado" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    fireEvent.click(screen.getByRole("button", { name: "Continuar y activar mi Bóveda" }));
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.deposit).toHaveBeenCalledWith({
      data: { wallet: "friend-wallet", vaultId: "btc", amount: "10" },
    });
    expect(mock.sign).toHaveBeenCalledTimes(2);
    expect(mock.navigate).not.toHaveBeenCalled();
  });
  it("an already signed-in visitor receives first and activates second", async () => {
    mock.authenticated = true;
    render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Recibir mi regalo" }));
    await screen.findByText("¡Regalo de $10.00 recibido!");
    expect(mock.deposit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continuar y activar mi Bóveda" }));
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.claim).toHaveBeenCalledTimes(1);
  });
  it("does not re-claim or pay another activation when deposit preparation fails", async () => {
    mock.authenticated = true;
    mock.deposit.mockResolvedValueOnce({ success: false });
    render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Recibir mi regalo" }));
    fireEvent.click(await screen.findByRole("button", { name: "Continuar y activar mi Bóveda" }));
    await screen.findByText(
      "Tu regalo ya está en tu Billetera. No se pudo activar la Bóveda; puedes continuar desde aquí.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.claim).toHaveBeenCalledTimes(1);
    expect(mock.sign).toHaveBeenCalledTimes(2);
    expect(mock.navigate).not.toHaveBeenCalledWith({ to: "/wallet" });
  });
  it("does not automatically retry a failed claim preparation", async () => {
    mock.authenticated = true;
    mock.claim.mockRejectedValueOnce(new Error("not ready"));
    render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Recibir mi regalo" }));
    await screen.findByText(
      "No se completó el reclamo. Puedes continuar para intentarlo de nuevo.",
    );
    expect(mock.claim).toHaveBeenCalledTimes(1);
    expect(mock.deposit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await screen.findByText("¡Regalo de $10.00 recibido!");
    expect(mock.claim).toHaveBeenCalledTimes(2);
    expect(mock.deposit).not.toHaveBeenCalled();
  });
  it("blocks a second claim while signing is in progress and never starts the deposit", async () => {
    mock.authenticated = true;
    mock.sign.mockImplementation(() => new Promise<string>(() => {}));
    render(<GiftClaimPage />);
    const receive = await screen.findByRole("button", { name: "Recibir mi regalo" });
    fireEvent.click(receive);
    fireEvent.click(receive);
    await waitFor(() => expect(mock.sign).toHaveBeenCalledTimes(1));
    expect(mock.claim).toHaveBeenCalledTimes(1);
    expect(mock.deposit).not.toHaveBeenCalled();
  });
});
