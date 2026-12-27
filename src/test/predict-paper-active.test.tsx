import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PredictPaperActive } from "@/components/predict-paper-active";
import type { LiveRound } from "@/lib/predict";

const now = 1_800_000_000_000;
const play = { id: "auto:POLY-1:up:1", asset: "BTC", window: "5m", side: "up" as const, entryPrice: 0.25, costMicro: "5000000", valueMicro: "5000000", state: "open", roundCloseAt: now + 180_000 };
const round: LiveRound = { eventId: "e", marketId: "POLY-1", downMarketId: "POLY-2", asset: "BTC", window: "5m", openTime: now / 1000 - 120, closeTime: play.roundCloseAt / 1000, upPrice: 0.3, downPrice: 0.7, volume: 0 };
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("seguimiento visual de pruebas automáticas", () => {
  it("updates value and PnL from the same round without changing the play", () => {
    const view = render(<PredictPaperActive plays={[play]} rounds={[round]} fresh />);
    const card = screen.getByRole("article", { name: "Prueba automática en curso" });
    expect(card.textContent).toContain("Sube 30%");
    expect(card.textContent).toContain("Baja 70%");
    expect(card.textContent).toContain("$6.00");
    expect(card.textContent).toContain("+$1.00 (+20.00%)");
    view.rerender(<PredictPaperActive plays={[play]} rounds={[{ ...round, upPrice: 0.2, downPrice: 0.8 }]} fresh />);
    expect(card.textContent).toContain("$4.00");
    expect(card.textContent).toContain("−$1.00 (-20.00%)");
    expect(play.valueMicro).toBe("5000000");
    expect(play.state).toBe("open");
  });
  it("does not use stale, missing or next-round odds", () => {
    const view = render(<PredictPaperActive plays={[play]} rounds={[{ ...round, closeTime: round.closeTime + 300 }]} fresh />);
    const card = screen.getByRole("article", { name: "Prueba automática en curso" });
    expect(card.textContent).toContain("Esperando porcentajes de esta ronda…");
    expect(card.textContent).toContain("$5.00");
    view.rerender(<PredictPaperActive plays={[play]} rounds={[round]} fresh={false} />);
    expect(card.textContent).not.toContain("Sube 30%");
    view.rerender(<PredictPaperActive plays={[play]} rounds={[{ ...round, upPrice: null }]} fresh />);
    expect(card.textContent).not.toContain("Sube 30%");
  });
  it("ticks the round clock and removes the card only when the recorded test closes", () => {
    const view = render(<PredictPaperActive plays={[play]} rounds={[round]} fresh />);
    expect(screen.getByText("3:00")).toBeTruthy();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("2:59")).toBeTruthy();
    view.rerender(<PredictPaperActive plays={[{ ...play, state: "take" }]} rounds={[round]} fresh />);
    expect(screen.queryByRole("article", { name: "Prueba automática en curso" })).toBeNull();
    const finished = screen.getByRole("article", { name: "Prueba automática terminada" });
    expect(finished.querySelector("details")?.open).toBe(false);
  });
  it("keeps a closed result folded across rerenders and dismisses only on request", () => {
    const hide = vi.fn();
    const p = { ...play, state: "trail", valueMicro: "7000000", peakMicro: "9000000", floorMicro: "8200000", events: [{ at: now, kind: "raise" as const, valueMicro: "9000000", peakMicro: "9000000", floorMicro: "8200000" }] };
    const view = render(<PredictPaperActive plays={[p]} onDismiss={hide} />);
    const card = screen.getByRole("article", { name: "Prueba automática terminada" });
    expect(card.textContent).toContain("+$1.53");
    expect(card.querySelector("details")?.open).toBe(false);
    view.rerender(<PredictPaperActive plays={[p]} onDismiss={hide} />);
    expect(screen.getByRole("article", { name: "Prueba automática terminada" })).toBeTruthy();
    expect(hide).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar tarjeta" }));
    expect(hide).toHaveBeenCalledWith(p.id);
  });
});