/**
 * Automatic «Prueba sin dinero»: the server opens the same pretend plays on real Bitcoin rounds while the app is
 * closed, to collect strategy data. Nothing here quotes, signs or touches a balance; the budget is pretend too.
 */
import { canPlayRound, type LiveRound, type PredictSide } from "@/lib/predict";
import type { RoundPoint } from "@/lib/predict-round-log";
import { paperOpen, paperPrice, paperStep, type PaperPlay } from "@/lib/predict-paper";
import { paperConsensusAllows, type PaperConsensus } from "./predict-paper-consensus";

/** `belowPrice` is an exclusive ceiling, for a band such as 45.0%–45.9%. */
export type PaperAutoRule = { minPrice: number; maxPrice: number; belowPrice?: number; minLeftMs: number; maxLeftMs: number; takeBps: number; maxAttempts: number };
/** BTC-only pretend plays: 15m high profit floors without stops; 5m and 4h entries paused. */
export const PAPER_AUTO = {
  assets: ["BTC"] as readonly string[], costMicro: 5_000_000n, pollMs: 5_000,
  rules: {
    // Only new 15m entries; older plays remain tracked with their entry-fixed rules.
    "15m": { minPrice: 0.33, maxPrice: 0.35, belowPrice: 0.35, minLeftMs: 240_000, maxLeftMs: 600_000, takeBps: 14_000, maxAttempts: 1 },
  } as Readonly<Record<string, PaperAutoRule>>,
  profile: "high-floor-btc-v18", reentryWaitMs: 60_000, feeSideBps: 470n,
  budgetMicro: 100_000_000n, minBudgetMicro: 5_000_000n, maxBudgetMicro: 10_000_000_000n,
} as const;
/** Round lengths the automatic test plays, shortest first. */
export const PAPER_AUTO_WINDOWS = ["5m", "15m", "4h"] as const;
export const PAPER_OPPOSITE_PROFILE = "opposite-trail-15m-v5";
export const PAPER_LATE_TIE_PROFILE = "late-tie-5m-v4";
/** Opposite reentry only inside this band: from 60%, below 65%. */
export const PAPER_OPPOSITE_BAND = { min: 0.60, below: 0.65 } as const;
export const paperAutoProfile = (window: string) => window === "4h" ? "high-floor-4h-v1" : window === "5m" ? PAPER_LATE_TIE_PROFILE : PAPER_AUTO.profile;
export const paperAutoRule = (window: string): PaperAutoRule | null => Object.hasOwn(PAPER_AUTO.rules, window) ? PAPER_AUTO.rules[window] ?? null : null;

/** The side to enter on this round right now, or null. Never the favourite, and only inside the entry window. */
export function paperAutoEntry(round: LiveRound, now: number): PredictSide | null {
  const rule = paperAutoRule(round.window);
  if (!rule || !PAPER_AUTO.assets.includes(round.asset) || !canPlayRound(round)) return null;
  const up = round.upPrice!, down = round.downPrice!;
  if (up === down) return null;
  const side: PredictSide = up < down ? "up" : "down";
  const price = Math.min(up, down);
  if (price < rule.minPrice || price > rule.maxPrice || (rule.belowPrice != null && price >= rule.belowPrice)) return null;
  const left = round.closeTime * 1000 - now;
  if (left < rule.minLeftMs || left > rule.maxLeftMs) return null;
  return side;
}

/** Count only observed crossings before entry. Touching 50% is not a crossing; missing history blocks entry. */
export function paperPriorCrosses(points: readonly RoundPoint[], round: LiveRound, now: number): number {
  let previous = 0, crosses = 0;
  for (const [t, up] of points) {
    if (t < round.openTime || t * 1000 >= now || !Number.isFinite(up) || up < 0 || up > 10_000) continue;
    const side = Math.sign(up - 5000);
    if (!side) continue;
    if (previous && side !== previous) crosses++;
    previous = side;
  }
  return crosses;
}

/** No same-direction BTC exposure across the two durations; finished/expired plays do not block. */
export function paperEntryFilters(plays: readonly PaperPlay[], round: LiveRound, side: PredictSide, now: number, points: readonly RoundPoint[]): boolean {
  return paperPriorCrosses(points, round, now) >= 1 && !plays.some((p) =>
    p.asset === round.asset && p.window !== round.window && ["5m", "15m"].includes(p.window) &&
    !p.done && p.closeTime * 1000 > now && p.side === side);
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
 * only a round's own end is applied. 15m permits one experimental opposite-side hold after a trail; 5m is a single
 * late-tie hold. New entries require available stake plus entry cost; preserved versions keep their own 4h rules.
 */
export function paperAutoTick(plays: readonly PaperPlay[], rounds: readonly LiveRound[] | null, now: number, enabled: boolean, availableMicro: bigint, entryPaths: ReadonlyMap<string, readonly RoundPoint[]> = new Map(), consensus: ReadonlyMap<string, PaperConsensus> = new Map()): PaperAutoTick {
  const next: PaperPlay[] = [], saves: PaperAutoTick["saves"] = [];
  let changed = false, available = availableMicro;
  for (const p of plays) {
    const n = paperStep(p, rounds ? paperPrice(rounds, p) : null, now);
    if (n.shielded !== p.shielded || n.loggedFloorMicro !== p.loggedFloorMicro || n.paused !== p.paused || n.peakMicro !== p.peakMicro) changed = true;
    const over = n.done?.kind === "ended" || now >= n.closeTime * 1000;
    if (n.done && !p.done) { changed = true; saves.push({ play: n, final: over }); }
    else if (n.done && over) saves.push({ play: n, final: true });
    next.push(n);
  }
  if (enabled && rounds) for (const r of rounds) {
    const attempts = next.filter((p) => p.roundId === r.marketId);
    const rule = paperAutoRule(r.window);
    if (!rule || available < PAPER_AUTO_ENTRY_MICRO || attempts.some((p) => !p.done)) continue;
    const last = attempts.reduce<PaperPlay | null>((latest, p) => !latest || p.armedAt > latest.armedAt ? p : latest, null);
    if (r.window === "15m" && last) {
      // The permission is fixed on a new initial entry; old v13 rounds must never gain an extra attempt.
      if (attempts.length !== 1 || !last.oppositeReentry || ![PAPER_AUTO.profile, "high-floor-btc-v17", "high-floor-btc-v16", "high-floor-btc-v15", "high-floor-btc-v14"].includes(last.profile ?? "") || last.done?.kind !== "trail" || now - last.done.at < PAPER_AUTO.reentryWaitMs || !canPlayRound(r)) continue;
      const left = r.closeTime * 1000 - now;
      const side: PredictSide = last.side === "up" ? "down" : "up";
      const price = side === "up" ? r.upPrice : r.downPrice;
      // Preserve the prior band/profile for initial plays already opened before this version.
      const legacy = last.profile !== PAPER_AUTO.profile;
      const ceiling = legacy ? 0.70 : PAPER_OPPOSITE_BAND.below;
      // Only a current leading opposite side inside its band; even a perfect result must exceed stake plus entry cost.
      if (left <= 60_000 || price == null || !Number.isFinite(price) || price < PAPER_OPPOSITE_BAND.min || price >= ceiling || PAPER_AUTO.costMicro * 1_000_000n / BigInt(Math.round(price * 1e6)) <= PAPER_AUTO_ENTRY_MICRO) continue;
      if (!paperEntryFilters(next, r, side, now, entryPaths.get(r.marketId) ?? [])) continue;
      const p = paperOpen(r, side, PAPER_AUTO.costMicro, now, { automatic: true });
      if (p) { next.push({ ...p, id: `auto:${r.marketId}:${side}:2`, protection: "hold-v1", profile: legacy ? "opposite-trail-15m-v4" : PAPER_OPPOSITE_PROFILE }); available -= PAPER_AUTO_ENTRY_MICRO; changed = true; }
      continue;
    }
    const side = paperAutoEntry(r, now);
    if (!side || attempts.length >= rule.maxAttempts) continue;
    if (r.window === "15m" && !paperConsensusAllows(side, consensus.get(r.marketId))) continue;
    // 4h reentries retain their existing net-profit requirement and profile restrictions.
    if (last && (attempts.some((p) => p.profile !== paperAutoProfile(r.window)) || !last.done || !["take", "trail"].includes(last.done.kind) || BigInt(last.done.valueMicro) - BigInt(last.costMicro) <= paperAutoFee(BigInt(last.costMicro)) * 2n || last.side === side || now - last.done.at < PAPER_AUTO.reentryWaitMs)) continue;
    if (!paperEntryFilters(next, r, side, now, entryPaths.get(r.marketId) ?? [])) continue;
    const p = paperOpen(r, side, PAPER_AUTO.costMicro, now, { automatic: true });
    if (p) {
      const opened: PaperPlay = r.window === "5m"
        ? { ...p, id: `auto:${r.marketId}:${side}:${attempts.length + 1}`, protection: "hold-v1", profile: PAPER_LATE_TIE_PROFILE }
        : { ...p, id: `auto:${r.marketId}:${side}:${attempts.length + 1}`, takeBps: rule.takeBps, highFloorArmBps: 16_000, ...(r.window === "4h" ? { highFloorPauseMs: 120_000 } : { oppositeReentry: true }), protection: "high-floor-v1" as const, profile: paperAutoProfile(r.window) };
      next.push(opened); available -= PAPER_AUTO_ENTRY_MICRO; changed = true;
    }
  }
  return { plays: next, saves, changed };
}

/** Net result of each round length: its plays' result minus their estimated venue costs. */
export function paperAutoWindowNet(rows: readonly { window: string; plays: number; sales: number; pnlMicro: bigint }[]) {
  return PAPER_AUTO_WINDOWS.map((window) => {
    const r = rows.find((x) => x.window === window);
    const plays = r?.plays ?? 0;
    return { window, plays, netMicro: (r?.pnlMicro ?? 0n) - paperAutoFee(PAPER_AUTO.costMicro) * BigInt(plays + (r?.sales ?? 0)) };
  });
}
