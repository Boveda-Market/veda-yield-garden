import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SofiaGuide } from "@/components/sofia-guide";
import { VaultCatalogWelcome, WalletJourneyWelcome } from "@/components/wallet-journey";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";
import { BITCOIN_CARD_ACTIVE_STEPS, BITCOIN_CARD_STEPS, type GuideStep } from "@/lib/sofia-guide";

const mock = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => mock.navigate }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
vi.mock("@/components/login-nudge", () => ({ LoginSheet: () => null }));
// The catalog banner only needs a tour it can open and dismiss; its stations and animations are irrelevant here.
vi.mock("@/components/app-tour", () => ({
  SofiaTour: ({ open, onClose }: { open: boolean; onClose?: () => void }) =>
    open ? <div role="dialog" aria-label="Tour con Sofía"><button onClick={onClose}>Cerrar tour</button></div> : null,
}));

const steps: GuideStep[] = [{ target: "[data-sofia='amount']", es: "Elige una cantidad.", en: "Choose an amount." }];
const flight = () => act(() => { vi.advanceTimersByTime(620); });

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.clearAllMocks(); vi.useFakeTimers(); window.history.replaceState({}, "", "/"); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("closing Sofía's guided tour", () => {
  it.each([{ cardSteps: BITCOIN_CARD_STEPS }, { cardSteps: BITCOIN_CARD_ACTIVE_STEPS }])("starts Bitcoin guidance at the deposit action and waits for the person's decision", ({ cardSteps }) => {
    expect(cardSteps).toHaveLength(1);
    expect(cardSteps[0]?.target).toBe("[data-sofia='vault-deposit']");
    const onFinish = vi.fn();
    render(<SofiaGuide steps={cardSteps} stage="bitcoin-card" autoStart onFinish={onFinish} finishLabel="Comenzar desde $20 mínimo"><div data-sofia="vault-stats" /><button data-sofia="vault-deposit">Deposit</button></SofiaGuide>);
    flight();
    expect(onFinish).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Comenzar desde $20 mínimo" }));
    expect(onFinish).toHaveBeenCalledOnce();
  });
  it("hands the screen back when the person closes the guide with its X", () => {
    const onClose = vi.fn();
    render(<SofiaGuide steps={steps} stage="bitcoin-card" onClose={onClose}><input data-sofia="amount" /></SofiaGuide>);
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    flight();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog", { name: "Tour con Sofía" })).not.toBeInTheDocument();
  });

  it("hands the screen back when Escape closes the guide", () => {
    const onClose = vi.fn();
    render(<SofiaGuide steps={steps} stage="bitcoin-card" onClose={onClose}><input data-sofia="amount" /></SofiaGuide>);
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    flight();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("never hands the screen back when the person finishes the guide", () => {
    const onClose = vi.fn(), onFinish = vi.fn();
    render(<SofiaGuide steps={steps} stage="bitcoin-card" autoStart onFinish={onFinish} finishLabel="Comenzar con $20" onClose={onClose}><input data-sofia="amount" /></SofiaGuide>);
    flight();
    fireEvent.click(screen.getByRole("button", { name: "Comenzar con $20" }));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("returns to Mi Billetera when the guided handoff dismisses the catalog tour", () => {
    saveWalletJourney("catalog");
    render(<VaultCatalogWelcome onOpenBitcoin={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Hacer el tour con Sofía" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/wallet" });
    expect(readWalletJourney()).toBeNull();
  });

  it("keeps free exploration in place when no guided handoff is pending", () => {
    render(<VaultCatalogWelcome onOpenBitcoin={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Hacer el tour con Sofía" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(mock.navigate).not.toHaveBeenCalled();
  });

  it("returns to Mi Billetera when the reserve tour is closed away from Billetera", () => {
    render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(mock.navigate).toHaveBeenCalledWith({ to: "/wallet" });
  });

  it("leaves the person in Mi Billetera when they close the reserve tour there", () => {
    window.history.replaceState({}, "", "/wallet");
    render(<WalletJourneyWelcome />);
    fireEvent.click(screen.getByRole("button", { name: "Oprime para comenzar" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tour" }));
    expect(mock.navigate).not.toHaveBeenCalled();
  });
});
