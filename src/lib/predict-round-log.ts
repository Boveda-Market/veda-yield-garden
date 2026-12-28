/**
 * Silent record of how real Up/Down rounds behave, for strategy analysis only: the odds path of each watched round,
 * with no play, quote, signature or balance involved. Stored server-side in service-role-only predict_round_logs.
 */
import { displayPredictPrice, type LiveRound } from "@/lib/predict";

export const ROUND_LOG = { assets: ["BTC"] as readonly string[], windows: ["5m", "15m", "4h"] as readonly string[] } as const;
/** [unix seconds, Sube in basis points, Baja in basis points] */
export type RoundPoint = [number, number, number];
export type RoundLog = { marketId: string; eventId: string; asset: string; window: string; openTime: number; closeTime: number; volume: number; points: RoundPoint[] };

/**
 * Adds one observation of each watched round to `logs` (keyed by market). A reading is kept only when the odds
 * moved since the last kept one, so quiet stretches cost nothing; the first reading of a block is always kept.
 */
export function observeRounds(logs: Map<string, RoundLog>, rounds: readonly LiveRound[], now: number): void {
  const t = Math.floor(now / 1000);
  for (const r of rounds) {
    if (!ROUND_LOG.assets.includes(r.asset) || !ROUND_LOG.windows.includes(r.window)) continue;
    if (!displayPredictPrice(r.upPrice) || !displayPredictPrice(r.downPrice) || t >= r.closeTime) continue;
    const up = Math.round(r.upPrice * 1e4), down = Math.round(r.downPrice * 1e4);
    let log = logs.get(r.marketId);
    if (!log) { log = { marketId: r.marketId, eventId: r.eventId, asset: r.asset, window: r.window, openTime: r.openTime, closeTime: r.closeTime, volume: r.volume, points: [] }; logs.set(r.marketId, log); }
    log.volume = r.volume;
    const last = log.points[log.points.length - 1];
    if (last && (last[0] >= t || (last[1] === up && last[2] === down))) continue;
    log.points.push([t, up, down]);
  }
}
