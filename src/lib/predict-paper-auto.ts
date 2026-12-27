/**
 * Automatic «Prueba sin dinero»: the server opens the same pretend plays on real Bitcoin rounds while the app is
 * closed, to collect strategy data. Same test profile as the manual card (predict-paper.ts); nothing here quotes,
 * signs or touches a balance.
 */
import { guardPauseMs } from "@/lib/predict-guard";
import { WINDOW_SECONDS, canPlayRound, type LiveRound, type PredictSide } from "@/lib/predict";
import { paperOpen, paperPrice, paperStep, type PaperPlay } from "@/lib/predict-paper";

/** Bitcoin only, 5 and 15 minute rounds, $5, entering the side that is losing between 22% and 35%. */
export const PAPER_AUTO = { asset: "BTC", windows: ["5m", "15m"] as readonly string[], costMicro: 5_000_000n, minPrice: 0.22, maxPrice: 0.35, pollMs: 10_000, entryMarginMs: 15_000 } as const;

/** The side to enter on this round right now, or null. Never the favourite, and never inside the final stretch. */
export function paperAutoEntry(round: LiveRound, now: number): PredictSide | null {
  if (round.asset !== PAPER_AUTO.asset || !PAPER_AUTO.windows.includes(round.window) || !canPlayRound(round)) return null;
  const up = round.upPrice!, down = round.downPrice!;
  if (up === down) return null;
  const side: PredictSide = up < down ? "up" : "down";
  const price = Math.min(up, down);
  if (price < PAPER_AUTO.minPrice || price > PAPER_AUTO.maxPrice) return null;
  if (round.closeTime * 1000 - now <= guardPauseMs(WINDOW_SECONDS[round.window]) + PAPER_AUTO.entryMarginMs) return null;
  return side;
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
 * only a round's own end is applied. Re-enter after the prior close, never with two open tests on one round.
 */
export function paperAutoTick(plays: readonly PaperPlay[], rounds: readonly LiveRound[] | null, now: number, enabled: boolean): PaperAutoTick {
  const next: PaperPlay[] = [], saves: PaperAutoTick["saves"] = [];
  let changed = false;
  for (const p of plays) {
    const n = paperStep(p, rounds ? paperPrice(rounds, p) : null, now);
    const over = n.done?.kind === "ended" || now >= n.closeTime * 1000;
    if (n.done && !p.done) { changed = true; saves.push({ play: n, final: over }); }
    else if (n.done && over) saves.push({ play: n, final: true });
    next.push(n);
  }
  if (enabled && rounds) for (const r of rounds) {
    const prior = next.filter((p) => p.roundId === r.marketId);
    // Keep all closed tests until the round ends: they provide stable entry numbering across workflow steps.
    // A fresh observation at least 10 s after the close avoids opening again on the same trigger sample.
    if (prior.some((p) => !p.done || now - p.done.at < PAPER_AUTO.pollMs)) continue;
    const side = paperAutoEntry(r, now);
    const p = side ? paperOpen(r, side, PAPER_AUTO.costMicro, now) : null;
    if (p) { next.push({ ...p, id: `auto:${r.marketId}:${side}:${prior.length + 1}` }); changed = true; }
  }
  return { plays: next, saves, changed };
}
