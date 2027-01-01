import { expect, it } from "vitest";
import { paperConsensus, paperConsensusAllows, paperLastThree, type PaperConsensus } from "./predict-paper-consensus";
import { paperAutoTick } from "./predict-paper-auto";
import type { LiveRound } from "./predict";
import type { BtcContext } from "./predict-btc-context";
import type { BtcFlow } from "./predict-btc-flow";

it("requires two same-side votes; missing, contrary and tied signals never vote in favor", () => {
  for (const side of ["up", "down"] as const) {
    const other = side === "up" ? "down" : "up";
    expect(paperConsensusAllows(side, { last3: side, flow: side, trend60: null })).toBe(true);
    expect(paperConsensusAllows(side, { last3: side, flow: other, trend60: side })).toBe(true);
    expect(paperConsensusAllows(side, { last3: side, flow: null, trend60: other })).toBe(false);
    expect(paperConsensusAllows(side, undefined)).toBe(false);
  }
});
it("uses exactly three contiguous previous 15m rounds, not gaps, ambiguous odds or future points", () => {
  const rows = [2700, 1800, 900].map((closeTime) => ({ openTime: closeTime - 900, closeTime, points: [[closeTime - 5, 10000, 0] as [number, number, number]] }));
  expect(paperLastThree(rows, 2700)).toBe("up");
  expect(paperLastThree(rows.slice(0, 2), 2700)).toBeNull();
  expect(paperLastThree(rows, 2800)).toBeNull();
  expect(paperLastThree([{ ...rows[0]!, points: [[2701, 10000, 0]] }, ...rows.slice(1)], 2700)).toBeNull();
  expect(paperLastThree([{ ...rows[0]!, points: [[2695, 6000, 4000]] }, ...rows.slice(1)], 2700)).toBeNull();
});
const ctx: BtcContext = { observedAt: 1200, candleCloseAt: 1200, priceUsd: 100, change5Pct: 0, change15Pct: 0, change60Pct: 1, range15Pct: 0, efficiency15: 0, regime: "lateral", source: "coinbase-btc-usd", classifier: "btc-regime-v2" };
const flow: BtcFlow = { observedAt: 1200, windowStartAt: 1140, windowEndAt: 1200, cvd60Btc: 1, takerBuyPct: 60, takerSellPct: 40, tradeCount: 2, tradesComplete: true, obi20Pct: null, bookAt: null, source: "coinbase-btc-usd", classifier: "btc-flow-v1" };
it("rejects stale, incomplete, tied or future measurements", () => {
  expect(paperConsensus(null, ctx, flow, 1200000)).toEqual({ last3: null, flow: "up", trend60: "up" });
  expect(paperConsensus(null, ctx, flow, 1400000)).toEqual({ last3: null, flow: null, trend60: null });
  expect(paperConsensus(null, ctx, flow, 1199000)).toEqual({ last3: null, flow: null, trend60: null });
  expect(paperConsensus(null, { ...ctx, change60Pct: 0 }, { ...flow, takerBuyPct: 50 }, 1200000)).toEqual({ last3: null, flow: null, trend60: null });
  expect(paperConsensus(null, null, { ...flow, tradesComplete: false }, 1200000).flow).toBeNull();
});
const now = 1200000;
const round: LiveRound = { marketId: "round", downMarketId: "down", eventId: "event", asset: "BTC", window: "15m", openTime: 1000, closeTime: 1500, upPrice: .35, downPrice: .65, volume: 0 };
const paths = new Map([["round", [[1100, 6000, 4000], [1110, 4000, 6000]] as [number, number, number][]]]);
const tick = (evidence?: PaperConsensus) => paperAutoTick([], [round], now, true, 100000000n, paths, evidence ? new Map([["round", evidence]]) : new Map());
it("gates only new main 15m plays and labels their strategy separately", () => {
  expect(tick().plays).toHaveLength(0);
  expect(tick({ last3: "up", flow: null, trend60: "down" }).plays).toHaveLength(0);
  const p = tick({ last3: null, flow: "up", trend60: "up" }).plays[0]!;
  expect(p.profile).toBe("high-floor-btc-v17");
  expect(paperAutoTick([p], [round], now + 5000, true, 100000000n, paths).plays[0]?.done).toBeUndefined();
  const closed = { ...p, profile: "high-floor-btc-v16", done: { kind: "trail" as const, valueMicro: "7400000", at: now - 60000 } };
  expect(paperAutoTick([closed], [round], now, true, 100000000n, paths).plays[1]?.profile).toBe("opposite-trail-15m-v4");
  expect(paperAutoTick([], [{ ...round, window: "5m", closeTime: 1290, upPrice: .455, downPrice: .545 }], now, true, 100000000n, paths).plays[0]?.profile).toBe("late-tie-5m-v4");
});