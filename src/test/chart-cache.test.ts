import { describe, expect, it } from "vitest";
import { cachedCandlesForRange, SWING_WINDOW_MS } from "@/lib/pool-candles";

describe("saved price history", () => {
  const now = 1_800_000_000_000;
  const dense = Array.from({ length: 30 }, (_, i) => ({ t: now - (30 - i) * 60_000, c: 60_000 + i, v: 1 }));

  it("rejects yesterday's dense series in the five-hour chart", () => {
    expect(cachedCandlesForRange(dense.map((c) => ({ ...c, t: c.t - 86_400_000 })), "1m", now)).toBeUndefined();
  });
  it("retains actual candles inside the five-hour window only", () => {
    expect(cachedCandlesForRange([{ t: now - SWING_WINDOW_MS - 1, c: 1, v: 0 }, ...dense], "1m", now)).toEqual(dense);
  });
  it("rejects malformed and future data", () => {
    expect(cachedCandlesForRange([...Array(30).fill({ t: now + 1, c: 1, v: 0 }), null, { t: now, c: -1, v: 0 }], "1m", now)).toBeUndefined();
  });
});