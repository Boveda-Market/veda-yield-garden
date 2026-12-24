import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WalletJourneyWelcome } from "@/components/wallet-journey";
import { readWalletJourney } from "@/lib/wallet-journey";

const mock = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
vi.mock("@/components/app-tour", () => ({
  SofiaTour: ({ open }: { open: boolean }) => open ? <div role="dialog" aria-label="Tour con Sofía" /> : null,
}));

describe("WalletJourneyWelcome", () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });
  afterEach(() => cleanup());

  it("offers the guided reserve tour to visitors", () => {
    render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" }));
    expect(screen.getByRole("dialog", { name: "Tour con Sofía" })).toBeInTheDocument();
    expect(mock.navigate).not.toHaveBeenCalled();
  });

  it("continues directly to the first vault when the wallet is already active", () => {
    const activate = vi.fn();
    render(<WalletJourneyWelcome visitor={false} onActivate={activate} />);
    fireEvent.click(screen.getByRole("button", { name: "Activar mi reserva" }));
    expect(activate).toHaveBeenCalledOnce();
    expect(mock.navigate).not.toHaveBeenCalled();
    expect(readWalletJourney()).toBeNull();
    expect(screen.queryByRole("dialog", { name: "Tour con Sofía" })).not.toBeInTheDocument();
    expect(screen.getByText("Tu billetera está activa. Abre tu primera bóveda o explora antes de depositar.")).toBeInTheDocument();
  });
});
