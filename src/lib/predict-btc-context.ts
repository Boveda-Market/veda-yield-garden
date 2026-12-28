/** Analysis only. Never a settlement oracle or an entry signal. */
import type { LiveRound } from "./predict";
import { ROUND_LOG } from "./predict-round-log";

export type BtcCandle = { t: number; low: number; high: number; close: number };
export type BtcRegime = "lateral" | "up" | "down";
export type BtcContext = {
  observedAt: number; candleCloseAt: number; priceUsd: number;
  change5Pct: number; change15Pct: number; range15Pct: number; efficiency15: number;
  regime: BtcRegime;
  change30Pct?: number; range30Pct?: number; efficiency30?: number; regime30?: BtcRegime;
  change60Pct?: number; range60Pct?: number; efficiency60?: number; regime60?: BtcRegime;
  source: "coinbase-btc-usd"; classifier: "btc-regime-v1" | "btc-regime-v2";
};
/** Preliminary research thresholds, not validated trading rules. */
export const BTC_REGIME = {
  minMovePct: 0.05, minEfficiency: 0.35, maxAgeSeconds: 120,
  w30: { minMovePct: 0.1, minEfficiency: 0.25 },
  w60: { minMovePct: 0.15, minEfficiency: 0.2 },
} as const;

function windowStats(sorted: readonly BtcCandle[], minutes: number, minMovePct: number, minEfficiency: number) {
  if (sorted.length < minutes + 1) return null;
  const slice = sorted.slice(-(minutes + 1));
  const first = slice[0], last = slice[slice.length - 1];
  if (!first || !last || slice.some((r, i) => i > 0 && r.t - (slice[i - 1]?.t ?? 0) !== 60)) return null;
  const changePct = (last.close / first.close - 1) * 100;
  const path = slice.reduce((total, r, i) => total + (i === 0 ? 0 : Math.abs(r.close - (slice[i - 1]?.close ?? r.close))), 0);
  const efficiency = path === 0 ? 0 : Math.abs(last.close - first.close) / path;
  const directional = Math.abs(changePct) >= minMovePct && efficiency >= minEfficiency;
  return {
    changePct,
    rangePct: (Math.max(...slice.slice(1).map((r) => r.high)) - Math.min(...slice.slice(1).map((r) => r.low))) / first.close * 100,
    efficiency,
    regime: (directional ? (changePct > 0 ? "up" : "down") : "lateral") as BtcRegime,
  };
}

export function btcContext(rows: readonly BtcCandle[], nowMs: number): BtcContext | null {
  const now = Math.floor(nowMs / 1000);
  const unique = new Map<number, BtcCandle>();
  for (const r of rows) {
    if (Number.isInteger(r.t) && r.t % 60 === 0 && r.t + 60 <= now &&
      [r.low, r.high, r.close].every((v) => Number.isFinite(v) && v > 0) && r.low <= r.close && r.close <= r.high) unique.set(r.t, r);
  }
  const candles = [...unique.values()].sort((a, b) => a.t - b.t).slice(-61);
  const last = candles[candles.length - 1];
  if (!last || now - (last.t + 60) > BTC_REGIME.maxAgeSeconds) return null;
  const w15 = windowStats(candles, 15, BTC_REGIME.minMovePct, BTC_REGIME.minEfficiency);
  const fiveAgo = candles[candles.length - 6];
  if (!w15 || !fiveAgo) return null;
  const w30 = windowStats(candles, 30, BTC_REGIME.w30.minMovePct, BTC_REGIME.w30.minEfficiency);
  const w60 = windowStats(candles, 60, BTC_REGIME.w60.minMovePct, BTC_REGIME.w60.minEfficiency);
  return {
    observedAt: now, candleCloseAt: last.t + 60, priceUsd: last.close,
    change5Pct: (last.close / fiveAgo.close - 1) * 100,
    change15Pct: w15.changePct, range15Pct: w15.rangePct, efficiency15: w15.efficiency, regime: w15.regime,
    ...(w30 ? { change30Pct: w30.changePct, range30Pct: w30.rangePct, efficiency30: w30.efficiency, regime30: w30.regime } : {}),
    ...(w60 ? { change60Pct: w60.changePct, range60Pct: w60.rangePct, efficiency60: w60.efficiency, regime60: w60.regime } : {}),
    source: "coinbase-btc-usd", classifier: "btc-regime-v2",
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
