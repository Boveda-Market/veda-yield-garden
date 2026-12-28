import { describe, expect, it } from "vitest";
import type { LiveRound } from "./predict";
import { btcContext, observeBtcContext, type BtcCandle, type BtcContext } from "./predict-btc-context";

const now = 1_200_000;
const candles = (value: (i: number) => number): BtcCandle[] => Array.from({ length: 16 }, (_, i) => ({ t: 240 + i * 60, close: value(i), low: value(i) - 1, high: value(i) + 1 }));
const round = (window: LiveRound["window"] = "15m", asset: LiveRound["asset"] = "BTC"): LiveRound => ({ marketId: window + asset, downMarketId: "down-" + window + asset, eventId: "event", asset, window, openTime: 1000, closeTime: 2000, upPrice: 0.5, downPrice: 0.51, volume: 0 });

describe("Bitcoin behaviour context, analysis only", () => {
  it("identifies a consistent rise and stores 5/15-minute movements", () => {
    const c = btcContext(candles((i) => 10_000 + i * 10), now);
    expect(c).toMatchObject({ regime: "up", priceUsd: 10_150, candleCloseAt: 1200, observedAt: 1200, classifier: "btc-regime-v1", efficiency15: 1 });
    expect(c?.change15Pct).toBeCloseTo(1.5);
    expect(c?.change5Pct).toBeCloseTo((10_150 / 10_100 - 1) * 100);
    expect(c?.range15Pct).toBeCloseTo(1.42);
  });
  it("identifies a consistent fall", () => {
    expect(btcContext(candles((i) => 10_000 - i * 10), now)).toMatchObject({ regime: "down", efficiency15: 1 });
  });
  it("identifies flat and noisy sideways movement, not every positive change as up", () => {
    expect(btcContext(candles(() => 10_000), now)).toMatchObject({ regime: "lateral", change15Pct: 0, efficiency15: 0 });
    expect(btcContext(candles((i) => 10_000 + (i % 2) * 100), now)?.regime).toBe("lateral");
  });
  it("does not use an unfinished or future minute to classify earlier observations", () => {
    const c = candles((i) => 10_000 + i);
    expect(btcContext([...c, { t: 1200, low: 1, high: 1, close: 1 }], now)).toEqual(btcContext(c, now));
  });
  it("leaves missing, stale, gapped and invalid reference data unavailable", () => {
    const c = candles(() => 10_000);
    expect(btcContext([], now)).toBeNull();
    expect(btcContext(c.slice(1), now)).toBeNull();
    expect(btcContext(c, now + 121_000)).toBeNull();
    expect(btcContext(c.filter((_, i) => i !== 8), now)).toBeNull();
    expect(btcContext(c.map((r, i) => i === 5 ? { ...r, close: NaN } : r), now)).toBeNull();
  });
  it("attaches one observation to all watched durations even without an odds move", () => {
    const logs = new Map<string, BtcContext>();
    const c = btcContext(candles(() => 10_000), now);
    observeBtcContext(logs, [round("5m"), round(), round("4h"), round("15m", "ETH")], c, now);
    observeBtcContext(logs, [round()], c, now + 5000);
    expect([...logs.keys()]).toEqual(["5mBTC", "15mBTC", "4hBTC"]);
    expect(logs.get("15mBTC")).toEqual(c);
  });
  it("does not attach missing/stale references or records outside the round", () => {
    const logs = new Map<string, BtcContext>();
    const c = btcContext(candles(() => 10_000), now);
    observeBtcContext(logs, [round()], null, now);
    observeBtcContext(logs, [round()], c, now + 121_000);
    observeBtcContext(logs, [round()], c, 900_000);
    expect(logs.size).toBe(0);
  });
});
