import type { PredictSide } from "./predict";
import type { RoundPoint } from "./predict-round-log";
import type { BtcContext } from "./predict-btc-context";
import type { BtcFlow } from "./predict-btc-flow";

export type PaperConsensus = { last3: PredictSide | null; flow: PredictSide | null; trend60: PredictSide | null };
export type PriorPaperRound = { openTime: number; closeTime: number; points: readonly RoundPoint[] };
/** Near-close odds are an estimated result, never an official settlement oracle. Missing rounds break the sequence. */
export function paperLastThree(rows: readonly PriorPaperRound[], openTime: number): PredictSide | null {
  if (rows.length !== 3) return null;
  let boundary = openTime, up = 0;
  for (const r of rows) {
    if (r.closeTime !== boundary || r.closeTime - r.openTime !== 900) return null;
    const last = [...r.points].filter(([t]) => t < r.closeTime && t >= r.closeTime - 15).sort((a, b) => b[0] - a[0])[0];
    if (!last || !last.every(Number.isFinite)) return null;
    if (last[1] >= 9500 && last[1] <= 10000 && last[2] >= 0 && last[2] <= 500) up++;
    else if (!(last[2] >= 9500 && last[2] <= 10000 && last[1] >= 0 && last[1] <= 500)) return null;
    boundary = r.openTime;
  }
  return up >= 2 ? "up" : "down";
}
const direction = (value: number | null | undefined, middle = 0): PredictSide | null =>
  value == null || !Number.isFinite(value) || value === middle ? null : value > middle ? "up" : "down";
const fresh = (at: number, now: number, age: number) => Number.isFinite(at) && at <= now && now - at <= age;
export function paperConsensus(last3: PredictSide | null, context: BtcContext | null, flow: BtcFlow | null, nowMs: number): PaperConsensus {
  const now = nowMs / 1000;
  return {
    last3,
    trend60: context && fresh(context.observedAt, now, 120) && fresh(context.candleCloseAt, now, 120) ? direction(context.change60Pct) : null,
    flow: flow && flow.tradesComplete && fresh(flow.observedAt, now, 90) && fresh(flow.windowEndAt, now, 90) && flow.windowEndAt - flow.windowStartAt === 60 && flow.takerBuyPct != null && flow.takerBuyPct >= 0 && flow.takerBuyPct <= 100 ? direction(flow.takerBuyPct, 50) : null,
  };
}
export function paperConsensusAllows(side: PredictSide, evidence: PaperConsensus | undefined): boolean {
  return !!evidence && [evidence.last3, evidence.flow, evidence.trend60].filter((v) => v === side).length >= 2;
}