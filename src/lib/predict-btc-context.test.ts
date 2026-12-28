import { describe, expect, it } from "vitest";
import type { LiveRound } from "./predict";
import { btcContext, observeBtcContext, type BtcCandle, type BtcContext } from "./predict-btc-context";

const now = 3_900_000;
const candles = (value: (i: number) => number, count = 16): BtcCandle[] => Array.from({ length: count }, (_, i) => ({ t: 3900 - (count - i) * 60, close: value(i), low: value(i) - 1, high: value(i) + 1 }));
const round = (window: LiveRound["window"] = "15m", asset: LiveRound["asset"] = "BTC"): LiveRound => ({ marketId: window + asset, downMarketId: "down-" + window + asset, eventId: "event", asset, window, openTime: 1000, closeTime: 2000, upPrice: 0.5, downPrice: 0.51, volume: 0 });

describe("Bitcoin behaviour context, analysis only", () => {
  it("identifies a consistent rise and stores 5/15-minute movements", () => {
    const c = btcContext(candles((i) => 10_000 + i * 10), now);
    expect(c).toMatchObject({ regime: "up", priceUsd: 10_150, candleCloseAt: 3900, observedAt: 3900, classifier: "btc-regime-v2", efficiency15: 1 });
    expect(c?.change15Pct).toBeCloseTo(1.5);
    expect(c?.change5Pct).toBeCloseTo((10_150 / 10_100 - 1) * 100);
    expect(c?.range15Pct).toBeCloseTo(1.42);
    expect(c?.regime30).toBeUndefined();
    expect(c?.regime60).toBeUndefined();
  });
  it("adds 30-minute and 1-hour trend regimes when 61 completed minutes are available", () => {
    const c = btcContext(candles((i) => 10_000 + i * 5, 61), now);
    expect(c).toMatchObject({ regime: "up", regime30: "up", regime60: "up", efficiency30: 1, efficiency60: 1, classifier: "btc-regime-v2" });
    expect(c?.change30Pct).toBeCloseTo((10_300 / 10_150 - 1) * 100);
    expect(c?.change60Pct).toBeCloseTo(3);
  });
  it("keeps 15m and 30m context while omitting 1h when an older gap exists", () => {
    const rows = candles((i) => 10_000 - i * 5, 61).filter((_, i) => i !== 10);
    const c = btcContext(rows, now);
    expect(c).toMatchObject({ regime: "down", regime30: "down" });
    expect(c?.regime60).toBeUndefined();
    expect(c?.change60Pct).toBeUndefined();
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
    expect(btcContext([...c, { t: 3900, low: 1, high: 1, close: 1 }], now)).toEqual(btcContext(c, now));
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
    const active = (window: LiveRound["window"] = "15m", asset: LiveRound["asset"] = "BTC"): LiveRound => ({ ...round(window, asset), openTime: 3000, closeTime: 4500 });
    observeBtcContext(logs, [active("5m"), active(), active("4h"), active("15m", "ETH")], c, now);
    observeBtcContext(logs, [active()], c, now + 5000);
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
