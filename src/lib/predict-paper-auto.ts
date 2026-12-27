/**
 * Automatic «Prueba sin dinero»: the server opens the same pretend plays on real BTC/ETH/SOL rounds while the app is
 * closed, to collect strategy data. Nothing here quotes, signs or touches a balance; the budget is pretend too.
 */
import { canPlayRound, type LiveRound, type PredictSide } from "@/lib/predict";
import { paperOpen, paperPrice, paperStep, type PaperPlay } from "@/lib/predict-paper";

/**
 * BTC, ETH and SOL, 15 minute rounds, $5, one entry per round on the side that is losing between 28% and 35%, with
 * 4 to 12 minutes left; cash out at +40%. Estimated venue cost: 4.7% of the stake on entry and again on a sale.
 */
export const PAPER_AUTO = {
  assets: ["BTC", "ETH", "SOL"] as readonly string[], windows: ["15m"] as readonly string[], costMicro: 5_000_000n, minPrice: 0.28, maxPrice: 0.35, pollMs: 10_000,
  minLeftMs: 240_000, maxLeftMs: 720_000, takeBps: 14_000, profile: "swing15-v4", feeSideBps: 470n,
  budgetMicro: 100_000_000n, minBudgetMicro: 5_000_000n, maxBudgetMicro: 10_000_000_000n,
} as const;

/** The side to enter on this round right now, or null. Never the favourite, and only inside the entry window. */
export function paperAutoEntry(round: LiveRound, now: number): PredictSide | null {
  if (!PAPER_AUTO.assets.includes(round.asset) || !PAPER_AUTO.windows.includes(round.window) || !canPlayRound(round)) return null;
  const up = round.upPrice!, down = round.downPrice!;
  if (up === down) return null;
  const side: PredictSide = up < down ? "up" : "down";
  const price = Math.min(up, down);
  if (price < PAPER_AUTO.minPrice || price > PAPER_AUTO.maxPrice) return null;
  const left = round.closeTime * 1000 - now;
  if (left < PAPER_AUTO.minLeftMs || left > PAPER_AUTO.maxLeftMs) return null;
  return side;
}

/** Estimated venue cost of one side (entry, or sale) of a play. */
export const paperAutoFee = (costMicro: bigint) => costMicro * PAPER_AUTO.feeSideBps / 10_000n;
/** What one new entry needs from the pretend budget: the stake plus its entry cost. */
export const PAPER_AUTO_ENTRY_MICRO = PAPER_AUTO.costMicro + paperAutoFee(PAPER_AUTO.costMicro);

export type PaperBudgetTotals = { plays: number; sales: number; pnlMicro: bigint };
/**
 * Pretend wallet since the last budget reset. Every finished play pays its entry cost, and a simulated sale pays the
 * sale cost too (a round that simply ended has no sale). `open` plays keep their stake and entry cost set aside.
 */
export function paperAutoBudget(budgetMicro: bigint, totals: PaperBudgetTotals, open: number) {
  const feesMicro = paperAutoFee(PAPER_AUTO.costMicro) * BigInt(totals.plays + totals.sales);
  const balanceMicro = budgetMicro + totals.pnlMicro - feesMicro;
  const availableMicro = balanceMicro - BigInt(open) * PAPER_AUTO_ENTRY_MICRO;
  return { feesMicro, balanceMicro, availableMicro, exhausted: open === 0 && balanceMicro < PAPER_AUTO_ENTRY_MICRO };
}

export type PaperAutoTick = {
  /** Plays still tracked: open ones, and closed ones until their round ends (their odds keep being recorded). */
  plays: PaperPlay[];
  /** Plays to copy to the analysis record now; `final` once the round is over. */
  saves: { play: PaperPlay; final: boolean }[];
  /** True when something other than an odds sample changed and should be stored right away. */
  changed: boolean;
};

/**
 * One observation for one account. `rounds` is null when the odds could not be read: nothing is observed or opened,
 * only a round's own end is applied. One entry per round, and only while `availableMicro` covers stake and entry cost.
 */
export function paperAutoTick(plays: readonly PaperPlay[], rounds: readonly LiveRound[] | null, now: number, enabled: boolean, availableMicro: bigint): PaperAutoTick {
  const next: PaperPlay[] = [], saves: PaperAutoTick["saves"] = [];
  let changed = false, available = availableMicro;
  for (const p of plays) {
    const n = paperStep(p, rounds ? paperPrice(rounds, p) : null, now);
    const over = n.done?.kind === "ended" || now >= n.closeTime * 1000;
    if (n.done && !p.done) { changed = true; saves.push({ play: n, final: over }); }
    else if (n.done && over) saves.push({ play: n, final: true });
    next.push(n);
  }
  if (enabled && rounds) for (const r of rounds) {
    // Closed tests stay tracked until their round ends, so a round is never entered twice.
    if (available < PAPER_AUTO_ENTRY_MICRO || next.some((p) => p.roundId === r.marketId)) continue;
    const side = paperAutoEntry(r, now);
    const p = side ? paperOpen(r, side, PAPER_AUTO.costMicro, now) : null;
    if (p) { next.push({ ...p, id: `auto:${r.marketId}:${side}:1`, takeBps: PAPER_AUTO.takeBps, profile: PAPER_AUTO.profile }); available -= PAPER_AUTO_ENTRY_MICRO; changed = true; }
  }
  return { plays: next, saves, changed };
}
