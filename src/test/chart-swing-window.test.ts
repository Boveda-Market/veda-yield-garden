import { describe, expect, it } from "vitest";
import { RANGE_RES, SWING_RANGE, SWING_WINDOW_MS, swingCandles } from "@/lib/pool-candles";

/** The strategy card and the Portafolio chart share one resolution: 1-minute candles over the last 5 h. */
describe("shared 5 h / 1-minute chart window", () => {
  it("draws 1-minute candles covering exactly 5 hours", () => {
    expect(SWING_RANGE).toBe("1m");
    expect(SWING_WINDOW_MS).toBe(5 * 3_600_000);
    expect(RANGE_RES["1m"]).toMatchObject({ tf: "minute", agg: 1, count: 300, ms: SWING_WINDOW_MS });
  });

  it("keeps only candles inside the last 5 hours", () => {
    const now = 1_800_000_000_000;
    const candles = [
      { t: now - 6 * 3_600_000, c: 1, v: 10 },
      { t: now - 5 * 3_600_000, c: 2, v: 20 },
      { t: now - 3_600_000, c: 3, v: 30 },
    ];
    expect(swingCandles(candles, now).map((c) => c.c)).toEqual([2, 3]);
  });
});
