import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PredictPaperRecent } from "@/components/predict-paper-recent";
import { LanguageProvider } from "@/lib/i18n";
const START = Date.UTC(2026, 11, 27, 13, 55);
const base = { id: "test", asset: "BTC", window: "5m", side: "down" as const, entryPrice: 0.26, costMicro: "5000000", valueMicro: "7000000", state: "take", at: START + 80_000, openedAt: START, closedAt: START + 80_000 };
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(START + 42_000); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("recent paper timing", () => {
  it.each(["5m", "15m", "4h"])("shows the actual %s market interval, not the entry or early close", (window) => {
    const roundCloseAt = Date.UTC(2026, 11, 27, 14, 0);
    const duration = window === "5m" ? 300_000 : window === "15m" ? 900_000 : 14_400_000;
    render(<LanguageProvider forced="es"><PredictPaperRecent plays={[{ ...base, window, roundCloseAt }]} /></LanguageProvider>);
    const range = new Intl.DateTimeFormat("es", { hour: "numeric", minute: "2-digit", hour12: true }).formatRange(new Date(roundCloseAt - duration), new Date(roundCloseAt));
    expect(screen.getByText(`Ronda ${range}`.replace(/\s+/g, " "))).toBeTruthy();
    expect(screen.getByText(/· 1 min 20 s$/)).toBeTruthy();
  });
  it("translates an open market interval and omits unavailable market times", () => {
    const roundCloseAt = Date.UTC(2026, 11, 27, 14, 0);
    render(<LanguageProvider forced="en"><PredictPaperRecent plays={[{ ...base, id: "open", state: "open", closedAt: null, roundCloseAt }, { ...base, id: "old" }]} /></LanguageProvider>);
    expect(screen.getAllByText(/^Round /)).toHaveLength(1);
    expect(screen.getByText(/elapsed 42 s$/)).toBeTruthy();
  });
  it("keeps a completed duration fixed while time passes", () => {
    render(<LanguageProvider forced="es"><PredictPaperRecent plays={[base]} /></LanguageProvider>);
    expect(screen.getByText(/· 1 min 20 s$/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(120_000); });
    expect(screen.getByText(/· 1 min 20 s$/)).toBeTruthy();
  });
  it("ticks open plays even when there are no manual tests, then freezes on close", () => {
    const view = render(<LanguageProvider forced="es"><PredictPaperRecent plays={[{ ...base, state: "open", closedAt: null }]} /></LanguageProvider>);
    expect(screen.getByText(/lleva 42 s$/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(20_000); });
    expect(screen.getByText(/lleva 1 min 2 s$/)).toBeTruthy();
    view.rerender(<LanguageProvider forced="es"><PredictPaperRecent plays={[base]} /></LanguageProvider>);
    expect(screen.queryByText(/lleva/)).toBeNull();
    expect(screen.getByText(/· 1 min 20 s$/)).toBeTruthy();
  });
  it("translates elapsed time and never invents duration for older closed responses", () => {
    const { openedAt, closedAt, ...old } = base;
    render(<LanguageProvider forced="en"><PredictPaperRecent plays={[{ ...base, id: "open", state: "open", closedAt: null }, { ...old, id: "old" }]} /></LanguageProvider>);
    expect(screen.getByText(/elapsed 42 s$/)).toBeTruthy();
    expect(screen.getByText("— · —")).toBeTruthy();
  });
});
