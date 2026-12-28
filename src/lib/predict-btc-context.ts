/** Analysis only. Never a settlement oracle or an entry signal. */
import type { LiveRound } from "./predict";
import { ROUND_LOG } from "./predict-round-log";

export type BtcCandle = { t: number; low: number; high: number; close: number };
export type BtcContext = {
  observedAt: number; candleCloseAt: number; priceUsd: number;
  change5Pct: number; change15Pct: number; range15Pct: number; efficiency15: number;
  regime: "lateral" | "up" | "down"; source: "coinbase-btc-usd"; classifier: "btc-regime-v1";
};
/** Preliminary research thresholds, not validated trading rules. */
export const BTC_REGIME = { minMovePct: 0.05, minEfficiency: 0.35, maxAgeSeconds: 120 } as const;

export function btcContext(rows: readonly BtcCandle[], nowMs: number): BtcContext | null {
  const now = Math.floor(nowMs / 1000);
  const unique = new Map<number, BtcCandle>();
  for (const r of rows) {
    if (Number.isInteger(r.t) && r.t % 60 === 0 && r.t + 60 <= now &&
      [r.low, r.high, r.close].every((v) => Number.isFinite(v) && v > 0) && r.low <= r.close && r.close <= r.high) unique.set(r.t, r);
  }
  const candles = [...unique.values()].sort((a, b) => a.t - b.t).slice(-16);
  const first = candles[0], last = candles[15], fiveAgo = candles[10];
  if (!first || !last || !fiveAgo || now - (last.t + 60) > BTC_REGIME.maxAgeSeconds ||
    candles.some((r, i) => i > 0 && r.t - (candles[i - 1]?.t ?? 0) !== 60)) return null;
  const change15Pct = (last.close / first.close - 1) * 100;
  const path = candles.reduce((total, r, i) => total + (i === 0 ? 0 : Math.abs(r.close - (candles[i - 1]?.close ?? r.close))), 0);
  const efficiency15 = path === 0 ? 0 : Math.abs(last.close - first.close) / path;
  const directional = Math.abs(change15Pct) >= BTC_REGIME.minMovePct && efficiency15 >= BTC_REGIME.minEfficiency;
  return {
    observedAt: now, candleCloseAt: last.t + 60, priceUsd: last.close,
    change5Pct: (last.close / fiveAgo.close - 1) * 100, change15Pct,
    range15Pct: (Math.max(...candles.slice(1).map((r) => r.high)) - Math.min(...candles.slice(1).map((r) => r.low))) / first.close * 100,
    efficiency15, regime: directional ? (change15Pct > 0 ? "up" : "down") : "lateral",
    source: "coinbase-btc-usd", classifier: "btc-regime-v1",
  };
}

/** One reference per watched round per block, independent of odds changes. */
export function observeBtcContext(logs: Map<string, BtcContext>, rounds: readonly LiveRound[], context: BtcContext | null, nowMs: number): void {
  if (!context || Math.floor(nowMs / 1000) - context.candleCloseAt > BTC_REGIME.maxAgeSeconds) return;
  for (const r of rounds) {
    if (ROUND_LOG.assets.includes(r.asset) && ROUND_LOG.windows.includes(r.window) &&
      nowMs >= r.openTime * 1000 && nowMs < r.closeTime * 1000 && !logs.has(r.marketId)) logs.set(r.marketId, context);
  }
}
