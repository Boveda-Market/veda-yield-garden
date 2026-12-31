import { describe, expect, it } from "vitest";
import { paperAutoTick, paperVolumePaused } from "./predict-paper-auto-v23";
import { paperOpen } from "./predict-paper";
import type { LiveRound } from "./predict";
import type { RoundPoint } from "./predict-round-log";

const now = 1_800_000_000_000;
const round = (window: "5m" | "15m", up = window === "5m" ? 0.46 : 0.35): LiveRound => ({
  marketId: window, downMarketId: `${window}-down`, eventId: window, asset: "BTC", window,
  openTime: now / 1000 - 120, closeTime: now / 1000 + (window === "5m" ? 90 : 300),
  upPrice: up, downPrice: 1 - up, volume: 0,
});
const points: RoundPoint[] = [[now / 1000 - 100, 6000, 4000], [now / 1000 - 90, 4000, 6000]];
const paths = new Map([["5m", points], ["15m", points]]);
const budget = 100_000_000n;

describe("freno de volumen solo para entrada principal de 15 min", () => {
  it("pauses at +75%, not below it", () => {
    expect(paperVolumePaused(false, 74.99)).toBe(false);
    expect(paperVolumePaused(false, 75)).toBe(true);
    expect(paperVolumePaused(false, 112)).toBe(true);
  });
  it("resumes at +60% and retains the brake in between", () => {
    expect(paperVolumePaused(true, 60.01)).toBe(true);
    expect(paperVolumePaused(true, 60)).toBe(false);
    expect(paperVolumePaused(false, 70)).toBe(false);
    expect(paperVolumePaused(true, -10)).toBe(false);
  });
  it("missing or invalid data neither starts a brake nor invents recovery", () => {
    for (const value of [null, NaN, Infinity]) {
      expect(paperVolumePaused(false, value)).toBe(false);
      expect(paperVolumePaused(true, value)).toBe(true);
    }
  });
  it("blocks only new main 15m entries; 5m remains intact", () => {
    expect(paperAutoTick([], [round("15m")], now, true, budget, paths, true).plays).toHaveLength(0);
    expect(paperAutoTick([], [round("5m")], now, true, budget, paths, true).plays[0]?.profile).toBe("late-tie-5m-v3");
    expect(paperAutoTick([], [round("15m")], now, true, budget, paths, false).plays[0]?.profile).toBe("high-floor-btc-v16");
  });
  it("preserves open v15 plays and permits their opposite reentry while paused", () => {
    const first = paperAutoTick([], [round("15m")], now, true, budget, paths).plays[0]!;
    const old = { ...first, profile: "high-floor-btc-v15" };
    expect(paperAutoTick([old], [round("15m")], now + 5000, true, budget, paths, true).plays[0]?.done).toBeUndefined();
    const closed = { ...old, done: { kind: "trail" as const, valueMicro: "7400000", at: now - 60_000 } };
    expect(paperAutoTick([closed], [round("15m", 0.4)], now, true, budget, paths, true).plays[1]?.profile).toBe("opposite-trail-15m-v3");
  });
  it("does not add a loss-streak pause", () => {
    const losses = ["a", "b"].map((id) => ({ ...paperOpen(round("15m"), "up", 5_000_000n, now - 20_000)!, id, roundId: id,
      done: { kind: "ended" as const, valueMicro: "0", at: now - 10_000 } }));
    expect(paperAutoTick(losses, [round("15m")], now, true, budget, paths, false).plays).toHaveLength(3);
  });
});