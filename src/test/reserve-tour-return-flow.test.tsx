import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WalletJourneyWelcome } from "@/components/wallet-journey";
import { saveReserveTourReturn, takeReserveTourReturn } from "@/lib/reserve-tour-return";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
vi.mock("@/components/app-tour", () => ({
  SofiaTour: ({ open, initialStep, onClose, onArticleOpen }: { open: boolean; initialStep: number; onClose: () => void; onArticleOpen: (step: number) => void }) =>
    open ? <div role="dialog" data-step={initialStep}><button onClick={() => onArticleOpen(1)}>Leer artículo</button><button onClick={onClose}>Cerrar</button></div> : null,
}));
beforeEach(() => { sessionStorage.clear(); localStorage.clear(); window.history.replaceState({}, "", "/wallet"); });
afterEach(cleanup);
describe("returning to the reserve welcome from the article", () => {
  it("normalizes an older step-two return to the single account introduction", () => {
    const first = render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" }));
    fireEvent.click(screen.getByRole("button", { name: "Leer artículo" }));
    first.unmount();
    render(<WalletJourneyWelcome />);
    expect(screen.getByRole("dialog").dataset["step"]).toBe("0");
    expect(takeReserveTourReturn("/wallet")).toBeNull();
  });
  it("a closed returned tour starts from step one when opened again", () => {
    saveReserveTourReturn("/wallet", 1);
    render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" }));
    expect(screen.getByRole("dialog").dataset["step"]).toBe("0");
  });
});