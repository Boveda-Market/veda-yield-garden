/**
 * Yield and risk of the automatic «Prueba sin dinero», per round length and strategy profile. Pretend amounts only:
 * every figure is net of the same estimated venue costs the pretend budget uses (one per entry, one more per sale).
 */
import { PAPER_AUTO } from "@/lib/predict-paper-auto";

export type PaperStatRow = { window: string; profile: string; costMicro: number; finalMicro: number; sold: boolean; closedAt: number };
export type PaperStats = {
  plays: number; wins: number; netMicro: number;
  /** Net won ÷ net lost; null with no plays or no losing play yet (the ratio would not be a number). */
  profitFactor: number | null;
  winRate: number | null; avgWinMicro: number | null; avgLossMicro: number | null;
  /** Largest fall of the accumulated net result from an earlier high, in close order. */
  maxDrawdownMicro: number;
  /** Mean net result per play ÷ its sample deviation, not annualized; null under PAPER_STATS_MIN_SHARPE plays. */
  sharpe: number | null;
  /** Plays never sold (they reached the round's end) and how many of those ended net-positive. */
  holds: number; holdWins: number;
};
export type PaperStatsGroup = PaperStats & { window: string; profile: string };

export const PAPER_STATS_MIN_SHARPE = 10;
const FEE_BPS = Number(PAPER_AUTO.feeSideBps);

/** Net result of one play: what it ended with minus its stake and its estimated venue costs. */
export const paperStatNet = (r: Pick<PaperStatRow, "costMicro" | "finalMicro" | "sold">) =>
  r.finalMicro - r.costMicro - Math.trunc(r.costMicro * FEE_BPS / 10_000) * (r.sold ? 2 : 1);

export function paperStats(rows: readonly PaperStatRow[]): PaperStats {
  const ordered = [...rows].sort((a, b) => a.closedAt - b.closedAt);
  let wins = 0, losses = 0, won = 0, lost = 0, net = 0, peak = 0, drawdown = 0, holds = 0, holdWins = 0;
  const nets: number[] = [];
  for (const r of ordered) {
    const n = paperStatNet(r);
    nets.push(n);
    net += n;
    if (n > 0) { wins++; won += n; } else if (n < 0) { losses++; lost -= n; }
    if (!r.sold) { holds++; if (n > 0) holdWins++; }
    if (net > peak) peak = net;
    if (peak - net > drawdown) drawdown = peak - net;
  }
  const plays = nets.length;
  let sharpe: number | null = null;
  if (plays >= PAPER_STATS_MIN_SHARPE) {
    const mean = net / plays;
    const deviation = Math.sqrt(nets.reduce((s, n) => s + (n - mean) ** 2, 0) / (plays - 1));
    if (deviation > 0) sharpe = mean / deviation;
  }
  return {
    plays, wins, netMicro: net, profitFactor: lost > 0 ? won / lost : null, winRate: plays ? wins / plays : null,
    avgWinMicro: wins ? Math.round(won / wins) : null, avgLossMicro: losses ? -Math.round(lost / losses) : null,
    maxDrawdownMicro: drawdown, sharpe, holds, holdWins,
  };
}

const ORDER = ["5m", "15m", "4h"];
/** One entry per round length and strategy profile, shortest round first, then the profile used most recently. */
export function paperStatsGroups(rows: readonly PaperStatRow[]): PaperStatsGroup[] {
  const groups = new Map<string, PaperStatRow[]>();
  for (const r of rows) { const k = `${r.window}\n${r.profile}`; const g = groups.get(k); if (g) g.push(r); else groups.set(k, [r]); }
  const rank = (w: string) => { const i = ORDER.indexOf(w); return i < 0 ? ORDER.length : i; };
  return [...groups.values()]
    .map((g) => ({ last: Math.max(...g.map((r) => r.closedAt)), window: g[0]?.window ?? "", profile: g[0]?.profile ?? "", stats: paperStats(g) }))
    .sort((a, b) => rank(a.window) - rank(b.window) || b.last - a.last)
    .map((g) => ({ ...g.stats, window: g.window, profile: g.profile }));
}
