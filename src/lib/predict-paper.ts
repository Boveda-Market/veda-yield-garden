/**
 * «Prueba sin dinero» for Doble o Nada (operator's private test account only): a pretend play that follows a real
 * round's live odds and runs the exact «Protección equilibrada» rules, so limits, timings and triggers can be observed.
 * Nothing here quotes, signs, sends or touches a balance; plays live in the browser and are never shown as real.
 */
import { GUARD, guardConfirms, guardDecision, guardPauseMs, guardRound, guardTrailFloor } from "@/lib/predict-guard";
import { WINDOW_SECONDS, canPlayRound, displayPredictPrice, type LiveRound, type PredictSide } from "@/lib/predict";

export const PAPER_TEST_EMAILS = ["packratagent@gmail.com"] as const;
export function paperEligible(email: string | null | undefined): boolean {
  const e = email?.trim().toLowerCase();
  return !!e && (PAPER_TEST_EMAILS as readonly string[]).includes(e);
}

export type PaperEventKind = "start" | "watch" | "shield" | "raise" | "held" | "closed" | "pause" | "ended";
export type PaperEvent = { at: number; kind: PaperEventKind; rule?: "trail" | "stop"; valueMicro: string; peakMicro: string; floorMicro: string | null };
export type PaperPlay = {
  id: string; asset: string; window: string; seconds: number; side: PredictSide; roundId: string; closeTime: number;
  costMicro: string; contractsMicro: string; entryPrice: number; armedAt: number;
  shielded: boolean; peakMicro: string; lastMicro: string; loggedFloorMicro: string;
  watching: boolean; paused: boolean; holding: boolean; retryAt: number;
  done?: { kind: "trail" | "stop" | "ended"; valueMicro: string; at: number };
  events: PaperEvent[];
};

const MAX_EVENTS = 40, MAX_PLAYS = 20;
const priceMicro = (p: number) => BigInt(Math.round(p * 1e6));
const sidePrice = (r: LiveRound, side: PredictSide) => side === "up" ? r.upPrice : r.downPrice;

/** Value of the pretend contracts at the round's current reference odds (no order book, so no selling spread). */
export const paperValue = (contractsMicro: bigint, price: number) => contractsMicro * priceMicro(price) / 1_000_000n;

export function paperOpen(round: LiveRound, side: PredictSide, costMicro: bigint, now: number): PaperPlay | null {
  const seconds = WINDOW_SECONDS[round.window];
  const price = sidePrice(round, side);
  if (!guardRound(seconds) || !canPlayRound(round) || !displayPredictPrice(price) || price <= 0 || costMicro <= 0n || round.closeTime * 1000 <= now) return null;
  const contracts = costMicro * 1_000_000n / priceMicro(price);
  const value = paperValue(contracts, price).toString();
  return {
    id: `${round.marketId}:${side}:${now}`, asset: round.asset, window: round.window, seconds, side, roundId: round.marketId, closeTime: round.closeTime,
    costMicro: costMicro.toString(), contractsMicro: contracts.toString(), entryPrice: price, armedAt: now,
    shielded: false, peakMicro: value, lastMicro: value, loggedFloorMicro: "0", watching: false, paused: false, holding: false, retryAt: 0,
    events: [{ at: now, kind: "start", valueMicro: value, peakMicro: value, floorMicro: null }],
  };
}

/** Current odds of the play's side on its own round; null once that round is no longer listed or has no price. */
export function paperPrice(rounds: readonly LiveRound[], play: Pick<PaperPlay, "roundId" | "side">): number | null {
  const r = rounds.find((x) => x.marketId === play.roundId);
  const p = r ? sidePrice(r, play.side) : null;
  return displayPredictPrice(p) ? p : null;
}

/** One observation. Returns the same object when nothing changed, so callers can skip the write. */
export function paperStep(play: PaperPlay, price: number | null, now: number): PaperPlay {
  if (play.done) return play;
  const cost = BigInt(play.costMicro), prevPeak = BigInt(play.peakMicro);
  const events: PaperEvent[] = [];
  const add = (kind: PaperEventKind, value: bigint, peak: bigint, floor: bigint | null, rule?: "trail" | "stop") =>
    events.push({ at: now, kind, valueMicro: value.toString(), peakMicro: peak.toString(), floorMicro: floor === null ? null : floor.toString(), ...(rule ? { rule } : {}) });
  const finish = (next: PaperPlay): PaperPlay => ({ ...next, events: [...play.events, ...events].slice(-MAX_EVENTS) });

  if (now >= play.closeTime * 1000) {
    const last = BigInt(play.lastMicro);
    add("ended", last, prevPeak, guardTrailFloor(cost, prevPeak));
    return finish({ ...play, done: { kind: "ended", valueMicro: play.lastMicro, at: now } });
  }
  if (price === null) return play;
  const value = paperValue(BigInt(play.contractsMicro), price);
  const d = guardDecision({ cost, value, shielded: play.shielded, peak: prevPeak, armedAt: play.armedAt, now, closeTime: play.closeTime, seconds: play.seconds });
  let next: PaperPlay = { ...play, lastMicro: value.toString(), peakMicro: d.peak.toString(), shielded: d.shielded };
  if (!play.watching && now - play.armedAt >= GUARD.graceMs) { next.watching = true; add("watch", value, d.peak, d.floor); }
  if (d.floor !== null) {
    const logged = BigInt(play.loggedFloorMicro);
    if (!play.shielded) { next.loggedFloorMicro = d.floor.toString(); add("shield", value, d.peak, d.floor); }
    // Log a higher floor only when it rose by at least 1% of the stake, so the record stays readable.
    else if (d.floor - logged >= cost / 100n) { next.loggedFloorMicro = d.floor.toString(); add("raise", value, d.peak, d.floor); }
  }
  if (!play.paused && play.closeTime * 1000 - now <= guardPauseMs(play.seconds)) { next.paused = true; add("pause", value, d.peak, d.floor); }
  if (d.action === "trail" || d.action === "stop") {
    if (play.retryAt <= now) {
      // Same check the real close makes before signing: the offer must still pay the rule's level.
      if (guardConfirms(d.action, cost, value, d.floor)) {
        add("closed", value, d.peak, d.floor, d.action);
        return finish({ ...next, holding: false, done: { kind: d.action, valueMicro: value.toString(), at: now } });
      }
      next.retryAt = now + GUARD.retryMs;
      if (!play.holding) { next.holding = true; add("held", value, d.peak, d.floor, d.action); }
    }
  } else if (play.holding) next.holding = false;
  const same = !events.length && next.lastMicro === play.lastMicro && next.peakMicro === play.peakMicro && next.shielded === play.shielded && next.holding === play.holding && next.retryAt === play.retryAt;
  return same ? play : finish(next);
}

const key = (wallet: string) => `boveda:predict-paper:${wallet}`;
const totalKey = (wallet: string) => `${key(wallet)}:total`;
const closedPnl = (p: PaperPlay) => p.done && p.done.kind !== "ended" ? BigInt(p.done.valueMicro) - BigInt(p.costMicro) : 0n;
const EMPTY: PaperPlay[] = [];
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; plays: PaperPlay[] }>();

export function readPaper(wallet: string | null | undefined): PaperPlay[] {
  if (!wallet || typeof localStorage === "undefined") return EMPTY;
  let raw: string | null = null;
  try { raw = localStorage.getItem(key(wallet)); } catch { return EMPTY; }
  const hit = cache.get(wallet);
  if (hit && hit.raw === raw) return hit.plays;
  let plays = EMPTY;
  try { const v: unknown = raw ? JSON.parse(raw) : null; if (Array.isArray(v)) plays = v.filter((p): p is PaperPlay => !!p && typeof p === "object" && typeof (p as PaperPlay).id === "string" && /^\d+$/.test(String((p as PaperPlay).costMicro)) && Array.isArray((p as PaperPlay).events)); } catch { plays = EMPTY; }
  cache.set(wallet, { raw, plays });
  return plays;
}

/** Only simulated sales count; a round's last observed value is not a settled prize. */
export function readPaperTotal(wallet: string | null | undefined): string {
  if (!wallet || typeof localStorage === "undefined") return "0";
  try {
    const raw = localStorage.getItem(totalKey(wallet));
    if (raw !== null && /^-?\d+$/.test(raw)) return raw;
    return readPaper(wallet).reduce((sum, p) => sum + closedPnl(p), 0n).toString();
  } catch { return "0"; }
}

export function resetPaperTotal(wallet: string) {
  try { localStorage.setItem(totalKey(wallet), "0"); } catch { return; }
  listeners.forEach((l) => l());
}

export function writePaper(wallet: string, update: (plays: PaperPlay[]) => PaperPlay[]) {
  const before = readPaper(wallet);
  const next = update(before);
  if (next === before) return;
  // Keep the running total even when an old log is deleted or the 20-play limit rolls over.
  const previous = new Set(before.filter((p) => p.done).map((p) => p.id));
  const added = next.reduce((sum, p) => sum + (previous.has(p.id) ? 0n : closedPnl(p)), 0n);
  const total = BigInt(readPaperTotal(wallet)) + added;
  try {
    localStorage.setItem(key(wallet), JSON.stringify(next.slice(-MAX_PLAYS)));
    localStorage.setItem(totalKey(wallet), total.toString());
  } catch { /* storage unavailable: the test simply is not kept */ }
  listeners.forEach((l) => l());
}

export const subscribePaper = (l: () => void) => { listeners.add(l); const s = () => l(); window.addEventListener("storage", s); return () => { listeners.delete(l); window.removeEventListener("storage", s); }; };
