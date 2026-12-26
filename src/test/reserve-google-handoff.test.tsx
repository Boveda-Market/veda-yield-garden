import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WALLET_STATIONS, WalletJourneyWelcome } from "@/components/wallet-journey";
import { readWalletJourney } from "@/lib/wallet-journey";
import { peekPendingDeposit } from "@/lib/resume-deposit";

const mock = vi.hoisted(() => ({ navigate: vi.fn(), login: vi.fn(), sign: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate, Link: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/lib/passkey-device", () => ({ deviceHasPasskey: () => true }));
vi.mock("@/hooks/use-boveda-session", () => ({ useBovedaSession: () => ({ ready: true, authenticated: false, login: mock.login, signAndSend: mock.sign }) }));
vi.mock("@/components/coinbase-note", () => ({ CoinbaseNote: () => null }));
vi.mock("@/components/app-tour", () => ({
  SofiaTour: ({ open, onFinish, finishLabel }: { open: boolean; onFinish?: () => void; finishLabel?: string }) => open ? <div role="dialog" aria-label="Tour con Sofía"><button onClick={onFinish}>{finishLabel}</button></div> : null,
}));

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); window.history.replaceState({}, "", "/wallet"); });
afterEach(cleanup);
const finish = () => { fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" })); fireEvent.click(screen.getByRole("button", { name: /^Siguiente$/ })); };

describe("first-reserve visitor handoff", () => {
  it("lets existing account holders open access directly without the tour or a money action", () => {
    render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "¿Ya tienes cuenta? Inicia sesión" }));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Entrar con email" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Recarga dólares/ })).toBeNull();
    expect(screen.queryByRole("dialog", { name: "Tour con Sofía" })).toBeNull();
    expect(mock.login).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
    expect(readWalletJourney()).toBeNull(); expect(peekPendingDeposit()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Seguir mirando" }));
    expect(mock.navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "¿Ya tienes cuenta? Inicia sesión" }));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  });
  it("keeps one introduction before access", () => { expect(WALLET_STATIONS).toHaveLength(1); });
  it("opens Google access rather than the catalog, without signing or creating a deposit", () => {
    render(<WalletJourneyWelcome />); finish();
    expect(screen.queryByRole("dialog", { name: "Tour con Sofía" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Continuar con Google" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Entrar con email/ }));
    expect(screen.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    expect(mock.navigate).not.toHaveBeenCalled();
    expect(mock.login).not.toHaveBeenCalled(); expect(mock.sign).not.toHaveBeenCalled();
    expect(readWalletJourney()).toBeNull(); expect(peekPendingDeposit()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continuar con Google" }));
    expect(mock.login).toHaveBeenCalledWith("google"); expect(mock.sign).not.toHaveBeenCalled();
  });
  it("returns to Wallet when closing access opened from another screen", () => {
    window.history.replaceState({}, "", "/portfolio");
    render(<WalletJourneyWelcome />); finish();
    fireEvent.click(screen.getByRole("button", { name: "Seguir mirando" }));
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/wallet" });
    expect(mock.login).not.toHaveBeenCalled();
  });
  it("preserves the active account's existing catalog handoff", () => {
    render(<WalletJourneyWelcome visitor={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Activar mi reserva" }));
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/app", hash: "open-btc" }); expect(readWalletJourney()).toBe("catalog");
    expect(mock.login).not.toHaveBeenCalled();
  });
});