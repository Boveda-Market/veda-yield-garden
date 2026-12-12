import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
const mock = vi.hoisted(() => ({
  authenticated: false, login: vi.fn(), sign: vi.fn(), navigate: vi.fn(), invalidate: vi.fn(),
  lookup: vi.fn(), claim: vi.fn(), confirm: vi.fn(), deposit: vi.fn(), status: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ ClientOnly: ({ children }: { children: ReactNode }) => children, Link: ({ children }: { children: ReactNode }) => children, useNavigate: () => mock.navigate }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: mock.invalidate }) }));
vi.mock("@/components/session-host", () => ({ HostedSession: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ ready: true, authenticated: mock.authenticated, walletAddress: mock.authenticated ? "friend-wallet" : null, login: mock.login, signAndSend: mock.sign }) }));
vi.mock("@/lib/vault-gifts.functions", () => ({ getVaultGiftByToken: mock.lookup, prepareVaultGiftClaim: mock.claim, confirmVaultGiftClaim: mock.confirm }));
vi.mock("@/lib/pilot-deposit.functions", () => ({ preparePilotDeposit: mock.deposit, pilotDepositStatus: mock.status }));
vi.mock("@/components/action-success", () => ({ ActionSuccess: ({ title, onClose }: { title: string; onClose: () => void }) => <div role="status">{title}<button onClick={onClose}>Ver mi Portafolio</button></div> }));
import { GiftClaimPage } from "@/components/gift-claim";
beforeEach(() => {
  vi.clearAllMocks(); sessionStorage.clear(); mock.authenticated = false;
  window.history.replaceState({}, "", `/regalo#c=${"a".repeat(43)}`);
  mock.lookup.mockResolvedValue({ state: "pending", vaultId: "btc", amountMicro: "10000000", senderName: "Ángel", message: "Un regalo" });
  mock.claim.mockResolvedValue({ transaction: [1], signature: "claim-signature", vaultId: "btc", amountMicro: "10000000" });
  mock.confirm.mockResolvedValue({ state: "confirmed" });
  mock.deposit.mockResolvedValue({ success: true, prepared: { transaction: btoa("deposit") } });
  mock.status.mockResolvedValue({ status: "confirmed" }); mock.sign.mockResolvedValue("deposit-signature");
});
afterEach(cleanup);
describe("recipient gift journey", () => {
  it("signing in with Google from the gift page waits for one intentional tap before activating", async () => {
    const view = render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Continuar con Google" }));
    expect(mock.login).toHaveBeenCalledWith("google"); expect(mock.claim).not.toHaveBeenCalled();
    mock.authenticated = true; view.rerender(<GiftClaimPage />);
    const go = await screen.findByRole("button", { name: "Activar mi Bóveda ahora" });
    expect(mock.claim).not.toHaveBeenCalled();
    fireEvent.click(go);
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.claim).toHaveBeenCalledTimes(1); expect(mock.deposit).toHaveBeenCalledWith({ data: { wallet: "friend-wallet", vaultId: "btc", amount: "10" } });
    expect(mock.sign).toHaveBeenCalledTimes(2); expect(mock.navigate).not.toHaveBeenCalled();
  });
  it("an already signed-in visitor activates with the single button", async () => {
    mock.authenticated = true; render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Activar mi Bóveda ahora" }));
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.claim).toHaveBeenCalledTimes(1);
  });
  it("does not re-claim or pay another activation when deposit preparation fails", async () => {
    mock.authenticated = true; mock.deposit.mockResolvedValueOnce({ success: false }); render(<GiftClaimPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Activar mi Bóveda ahora" }));
    await screen.findByText("Tu regalo ya está en tu Billetera. No se pudo activar la Bóveda; puedes continuar desde aquí.");
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await screen.findByText("¡Tu Bóveda está activa!");
    expect(mock.claim).toHaveBeenCalledTimes(1); expect(mock.sign).toHaveBeenCalledTimes(2);
    expect(mock.navigate).not.toHaveBeenCalledWith({ to: "/wallet" });
  });
  it("blocks a second activation while signing is in progress", async () => {
    mock.authenticated = true; mock.sign.mockImplementation(() => new Promise<string>(() => {})); render(<GiftClaimPage />);
    const activate = await screen.findByRole("button", { name: "Activar mi Bóveda ahora" });
    fireEvent.click(activate); fireEvent.click(activate);
    await waitFor(() => expect(mock.sign).toHaveBeenCalledTimes(1));
    expect(mock.claim).toHaveBeenCalledTimes(1); expect(mock.deposit).not.toHaveBeenCalled();
  });
});