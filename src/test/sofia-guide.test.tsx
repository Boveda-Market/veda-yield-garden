import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SofiaGuide } from "@/components/sofia-guide";
import { BovedaSessionContext, type BovedaSession } from "@/hooks/use-boveda-session";
import { GUIDE_IDLE_MS, GUIDE_OFFER_MS, SOFIA_GUIDE_OFFER_KEY, SOFIA_GUIDE_START, shouldOfferGuide, type GuideStep } from "@/lib/sofia-guide";
vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ lang: "es" }) }));
vi.mock("@/lib/back-close", () => ({ BackToClose: () => null }));
const steps: GuideStep[] = [
  { target: "[data-sofia='amount']", es: "Elige una cantidad.", en: "Choose an amount." },
  { target: "[data-sofia='confirm']", es: "Solo tú autorizas.", en: "Only you authorize." },
];
beforeEach(() => { vi.useFakeTimers(); sessionStorage.clear(); localStorage.clear(); });
afterEach(async () => { await act(async () => { cleanup(); }); vi.useRealTimers(); });
const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
describe("contextual Sofía assistance", () => {
  it("never automatically offers beginner guidance to an external-wallet account", () => {
    const session: BovedaSession = { ready: true, authenticated: true, userId: "did:privy:test", label: "Test", walletAddress: "test", error: null, login: vi.fn(), logout: vi.fn(), signAndSend: vi.fn(), externalWallet: true, beginnerGuides: false };
    render(<BovedaSessionContext.Provider value={session}><SofiaGuide steps={steps} stage="deposit"><input data-sofia="amount" /></SofiaGuide></BovedaSessionContext.Provider>);
    advance(50_000);
    expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBeNull();
  });
  it("offers once after 40 seconds, expires after 8 seconds and does not repeat after remount", () => {
    const view = render(<SofiaGuide steps={steps} stage="withdraw"><input data-sofia="amount" /></SofiaGuide>);
    advance(GUIDE_IDLE_MS - 1); expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBeNull();
    advance(1); expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBe("1"); expect(screen.getByRole("status")).toBeInTheDocument();
    advance(GUIDE_OFFER_MS); expect(screen.queryByRole("status")).not.toBeInTheDocument();
    view.unmount(); render(<SofiaGuide steps={steps} stage="receive"><input data-sofia="amount" /></SofiaGuide>);
    advance(40_000); expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("never changes the amount or invokes confirmation when starting, advancing or closing the guide", () => {
    const confirm = vi.fn();
    render(<SofiaGuide steps={steps} stage="deposit"><input aria-label="Amount" data-sofia="amount" defaultValue="25" /><button data-sofia="confirm" onClick={confirm}>Authorize</button></SofiaGuide>);
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    advance(620); fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    advance(620); fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" }));
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue("25"); expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Authorize" })); expect(confirm).toHaveBeenCalledOnce();
  });
  it("stops a running guide during signing and offers nothing", () => {
    const view = render(<SofiaGuide steps={steps} stage="deposit"><input data-sofia="amount" /></SofiaGuide>);
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    view.rerender(<SofiaGuide steps={steps} stage="deposit" blocked><input data-sofia="amount" /></SofiaGuide>);
    act(() => window.dispatchEvent(new Event(SOFIA_GUIDE_START)));
    advance(50_000); expect(screen.queryByRole("status")).not.toBeInTheDocument(); expect(screen.queryByRole("button", { name: "Cerrar tour" })).not.toBeInTheDocument();
  });
  it("does not offer or start guidance on a receipt", async () => {
    render(<SofiaGuide steps={steps} stage="withdraw"><div data-sofia-stop>Receipt</div><input data-sofia="amount" /></SofiaGuide>);
    await act(async () => {});
    act(() => window.dispatchEvent(new Event(SOFIA_GUIDE_START)));
    advance(50_000); expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBeNull(); expect(screen.queryByRole("button", { name: "Cerrar tour" })).not.toBeInTheDocument();
  });
  it("does not offer help after the user already took a tour", () => {
    render(<SofiaGuide steps={steps} stage="receive"><input data-sofia="amount" /></SofiaGuide>);
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    advance(620); fireEvent.click(screen.getByRole("button", { name: "Seguir explorando" })); advance(50_000);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("resets idle time on input so normal interaction does not trigger the invitation", () => {
    render(<SofiaGuide steps={steps} stage="deposit"><input aria-label="Amount" data-sofia="amount" /></SofiaGuide>);
    advance(30_000); fireEvent.input(screen.getByRole("textbox"), { target: { value: "50" } }); advance(30_000);
    expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBeNull(); advance(10_000); expect(sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY)).toBe("1");
  });
  it("starts only the top sheet from the chat request and places the floating tour inside it", () => {
    render(<><div role="dialog"><SofiaGuide steps={steps} stage="back"><input data-sofia="amount" /></SofiaGuide></div><div role="dialog" data-testid="front-sheet"><SofiaGuide steps={steps} stage="front"><input data-sofia="amount" /></SofiaGuide></div></>);
    act(() => window.dispatchEvent(new Event(SOFIA_GUIDE_START)));
    advance(620); expect(screen.getAllByRole("button", { name: "Cerrar tour" })).toHaveLength(1);
    expect(screen.getByTestId("front-sheet")).toContainElement(screen.getByRole("dialog", { name: "Tour con Sofía" }));
  });
  it("uses the welcome tour's floating overlay and moves Sofía to each selected control", () => {
    const box = (top: number) => ({ x: 24, y: top, left: 24, top, width: 280, height: 48, right: 304, bottom: top + 48, toJSON: () => ({}) }) as DOMRect;
    render(<SofiaGuide steps={steps} stage="deposit"><input data-sofia="amount" /><button data-sofia="confirm">Authorize</button></SofiaGuide>);
    vi.spyOn(document.querySelector("[data-sofia='amount']")!, "getBoundingClientRect").mockReturnValue(box(100));
    vi.spyOn(document.querySelector("[data-sofia='confirm']")!, "getBoundingClientRect").mockReturnValue(box(500));
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    expect(screen.getByRole("dialog", { name: "Tour con Sofía" })).toHaveAttribute("data-sofia-guide-overlay");
    advance(620);
    const firstTop = (document.querySelector("[data-sofia-orb]") as HTMLElement).style.top;
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" })); advance(620);
    const secondTop = (document.querySelector("[data-sofia-orb]") as HTMLElement).style.top;
    expect(secondTop).not.toBe(firstTop);
    expect(screen.getByRole("dialog", { name: "Tour con Sofía" }).textContent).toContain("Solo tú autorizas.");
  });
  it("suppresses automatic idle offers when allowAutoOffer is false, while keeping manual access", () => {
    render(<SofiaGuide steps={steps} stage="deposit" allowAutoOffer={false}><input data-sofia="amount" /></SofiaGuide>);
    advance(45_000);
    expect(screen.queryByRole("button", { name: /Ver guía|See guide/i })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tomar tour con Sofía" }));
    expect(screen.getByRole("dialog", { name: "Tour con Sofía" })).toBeInTheDocument();
  });
});
describe("invitation safety policy", () => {
  const base = { idleMs: 40_000, explorations: 0, blocked: false, hidden: false, offered: false, visible: true };
  it("never offers during a financial operation or receipt", () => { expect(shouldOfferGuide({ ...base, blocked: true })).toBe(false); });
  it("respects hidden Sofía", () => { expect(shouldOfferGuide({ ...base, hidden: true })).toBe(false); });
  it("does not suggest help in the background", () => { expect(shouldOfferGuide({ ...base, visible: false })).toBe(false); });
  it("offers after three exploratory stage changes, not two", () => {
    expect(shouldOfferGuide({ ...base, idleMs: 0, explorations: 2 })).toBe(false);
    expect(shouldOfferGuide({ ...base, idleMs: 0, explorations: 3 })).toBe(true);
  });
});
