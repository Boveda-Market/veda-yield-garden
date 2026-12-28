/**
 * «Prueba sin dinero» for Doble o Nada (operator's private test account only): a pretend play that follows a real
 * round's live odds with its own test profile: a fixed +30% take-profit (no trailing floor) and the guard's −35% stop;
 * simulated closes freeze at the observed value, and the real «Protección equilibrada» rules are not changed by it.
 * Nothing here quotes, signs, sends or touches a balance; plays live in the browser and are never shown as real.
 * Finished plays are also copied to the account's private analysis table (predict-paper-save.ts), odds path included.
 */
import { guardLevels, guardPauseMs, guardRound } from "@/lib/predict-guard";
import { WINDOW_SECONDS, canPlayRound, displayPredictPrice, type LiveRound, type PredictSide } from "@/lib/predict";

export const PAPER_TEST_EMAILS = ["packratagent@gmail.com"] as const;
export function paperEligible(email: string | null | undefined): boolean {
  const e = email?.trim().toLowerCase();
  return !!e && (PAPER_TEST_EMAILS as readonly string[]).includes(e);
}

/** Test profile for underdog swings: cash out the moment the value touches cost +30%; the stop stays at the guard's −35%. */
export const PAPER_TAKE_BPS = 13_000n;
/** A play may carry its own take-profit (the automatic test does); anything else uses the +30% test profile. */
export const paperTakeBps = (takeBps?: number) => typeof takeBps === "number" && Number.isInteger(takeBps) && takeBps > 10_000 && takeBps <= 100_000 ? BigInt(takeBps) : PAPER_TAKE_BPS;
export const paperLevels = (costMicro: bigint, takeBps?: number) => ({ take: costMicro * paperTakeBps(takeBps) / 10_000n, stop: guardLevels(costMicro).stop });

export type PaperRule = "take" | "stop" | "trail";
export type PaperEventKind = "start" | "watch" | "shield" | "raise" | "held" | "closed" | "pause" | "ended";
export type PaperEvent = { at: number; kind: PaperEventKind; rule?: PaperRule; valueMicro: string; peakMicro: string; floorMicro: string | null };
export type PaperPlay = {
  id: string; asset: string; window: string; seconds: number; side: PredictSide; roundId: string; closeTime: number;
  costMicro: string; contractsMicro: string; entryPrice: number; armedAt: number;
  shielded: boolean; peakMicro: string; lastMicro: string; loggedFloorMicro: string;
  watching: boolean; paused: boolean; holding: boolean; retryAt: number;
  done?: { kind: PaperRule | "ended"; valueMicro: string; at: number };
  /** Automatic tests only: their own take-profit in basis points of cost, and the strategy profile that opened them. */
  takeBps?: number; profile?: string;
  /** Fixed at initial entry: permits the one experimental opposite-side 15m reentry; absent preserves old rounds. */
  oppositeReentry?: boolean;
  /** New automatic profile only; absent on manual and previously opened tests. */
  /** "hold-v1": never sold; at the round's end it is settled from the last observed odds (above 50% pays $1 a contract, else $0). */
  protection?: "swing-floor-v1" | "hold-v1" | "high-floor-v1";
  /** New automatic 15m plays only: enable the loss stop inside this remaining-time window. */
  stopLeftMs?: number;
  /** High-floor activation fixed at entry; absent on v12 plays, which retain +70%. */
  highFloorArmBps?: number;
  /** Entry-fixed final pause; absent preserves the older high-floor one-minute pause. */
  highFloorPauseMs?: number;
  /** Observed odds as [seconds since entry, price]; keeps going after a simulated close until the round ends. */
  path?: [number, number][];
  /** Analysis copy: 1 = saved at close, 2 = saved again once the round ended. */
  synced?: 1 | 2;
  events: PaperEvent[];
};

const MAX_EVENTS = 40, MAX_PLAYS = 20, MAX_PATH = 400;
const priceMicro = (p: number) => BigInt(Math.round(p * 1e6));
const sidePrice = (r: LiveRound, side: PredictSide) => side === "up" ? r.upPrice : r.downPrice;

/** Next odds sample, or null when it is too soon: at most one every 3 s, and every 15 s while the price is flat. */
function sampled(play: PaperPlay, price: number, now: number): [number, number][] | null {
  const path = play.path ?? [];
  const last = path[path.length - 1];
  const t = Math.max(0, Math.round((now - play.armedAt) / 1000)), p = Math.round(price * 1e4) / 1e4;
  if (path.length >= MAX_PATH || t > (play.seconds === 14_400 ? 14_400 : 1000)) return null;
  if (last && (t - last[0] < (play.seconds === 14_400 ? 36 : 3) || (last[1] === p && t - last[0] < 15))) return null;
  return [...path, [t, p]];
}

/** Value of the pretend contracts at the round's current reference odds (no order book, so no selling spread). */
export const paperValue = (contractsMicro: bigint, price: number) => contractsMicro * priceMicro(price) / 1_000_000n;

/** Profit retention, not a percentage of the whole position. Never lowers the floor. */
export function paperSwingFloor(cost: bigint, peak: bigint): bigint | null {
  if (peak < cost * 12_000n / 10_000n) return null;
  return peak < cost * 14_000n / 10_000n ? cost * 11_000n / 10_000n : cost + (peak - cost) * 80n / 100n;
}

/** Retain 80% of peak profit after the play-specific threshold; default +70% preserves v12. */
export function paperHighFloor(cost: bigint, peak: bigint, armBps = 17_000): bigint | null {
  if (peak * 10_000n < cost * BigInt(armBps)) return null;
  return cost + (peak - cost) * 80n / 100n;
}

export function paperOpen(round: LiveRound, side: PredictSide, costMicro: bigint, now: number, options?: { automatic: boolean }): PaperPlay | null {
  const seconds = WINDOW_SECONDS[round.window];
  const price = sidePrice(round, side);
  if (!(guardRound(seconds) || (options?.automatic && seconds === 14_400)) || !canPlayRound(round) || !displayPredictPrice(price) || price <= 0 || costMicro <= 0n || round.closeTime * 1000 <= now) return null;
  const contracts = costMicro * 1_000_000n / priceMicro(price);
  const value = paperValue(contracts, price).toString();
  return {
    id: `${round.marketId}:${side}:${now}`, asset: round.asset, window: round.window, seconds, side, roundId: round.marketId, closeTime: round.closeTime,
    costMicro: costMicro.toString(), contractsMicro: contracts.toString(), entryPrice: price, armedAt: now,
    shielded: false, peakMicro: value, lastMicro: value, loggedFloorMicro: "0", watching: true, paused: false, holding: false, retryAt: 0,
    events: [{ at: now, kind: "start", valueMicro: value, peakMicro: value, floorMicro: null }], path: [[0, Math.round(price * 1e4) / 1e4]],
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
  if (play.done) {
    // After a simulated close, only keep recording the round's odds: they show what holding would have done.
    if (play.done.kind === "ended" || price === null || now >= play.closeTime * 1000) return play;
    const path = sampled(play, price, now);
    return path ? { ...play, path } : play;
  }
  const cost = BigInt(play.costMicro), prevPeak = BigInt(play.peakMicro);
  const events: PaperEvent[] = [];
  const add = (kind: PaperEventKind, value: bigint, peak: bigint, floor: bigint | null, rule?: PaperRule) =>
    events.push({ at: now, kind, valueMicro: value.toString(), peakMicro: peak.toString(), floorMicro: floor === null ? null : floor.toString(), ...(rule ? { rule } : {}) });
  const finish = (next: PaperPlay): PaperPlay => ({ ...next, events: [...play.events, ...events].slice(-MAX_EVENTS) });

  if (now >= play.closeTime * 1000) {
    const seen = BigInt(play.lastMicro), contracts = BigInt(play.contractsMicro);
    // A held play is an estimate of the settlement, not an observed sale: the side last seen above 50% is taken as the winner.
    const last = play.protection === "hold-v1" || play.protection === "high-floor-v1" ? seen * 2n >= contracts ? contracts : 0n : seen;
    add("ended", last, prevPeak, null);
    return finish({ ...play, done: { kind: "ended", valueMicro: last.toString(), at: now } });
  }
  if (price === null) return play;
  const value = paperValue(BigInt(play.contractsMicro), price);
  // Manual/legacy profiles retain fixed targets; only new automatic plays opt into the two-step floor.
  const peak = value > prevPeak ? value : prevPeak;
  const levels = paperLevels(cost, play.takeBps);
  const highFloor = play.protection === "high-floor-v1";
  const pausedNow = play.closeTime * 1000 - now <= (highFloor ? (play.highFloorPauseMs ?? 60_000) : play.seconds === 14_400 ? 120_000 : guardPauseMs(play.seconds));
  const floor = highFloor ? paperHighFloor(cost, peak, play.highFloorArmBps) : play.protection === "swing-floor-v1" ? paperSwingFloor(cost, peak) : null;
  const stopActive = play.stopLeftMs === undefined || play.closeTime * 1000 - now <= play.stopLeftMs;
  const action: PaperRule | null = pausedNow || play.protection === "hold-v1" ? null : highFloor ? floor !== null && value <= floor ? "trail" : null : stopActive && value <= levels.stop ? "stop" : play.protection === "swing-floor-v1" ? floor !== null && value <= floor ? "trail" : null : value >= levels.take ? "take" : null;
  const next: PaperPlay = { ...play, lastMicro: value.toString(), peakMicro: peak.toString(), watching: true };
  if (floor !== null) {
    next.shielded = true;
    next.loggedFloorMicro = floor.toString();
    if (!play.shielded) add("shield", value, peak, floor);
    else if (floor > BigInt(play.loggedFloorMicro)) add("raise", value, peak, floor);
  }
  const path = sampled(play, price, now);
  if (path) next.path = path;
  if (!play.paused && pausedNow && play.protection !== "hold-v1") { next.paused = true; add("pause", value, peak, null); }
  if (action) {
    // Freeze at the observed value on a trigger, never invent a sale exactly at the level.
    add("closed", value, peak, action === "take" ? levels.take : action === "trail" ? floor : levels.stop, action);
    return finish({ ...next, holding: false, retryAt: 0, done: { kind: action, valueMicro: value.toString(), at: now } });
  } else if (play.holding) next.holding = false;
  const same = !events.length && !path && next.lastMicro === play.lastMicro && next.peakMicro === play.peakMicro && next.shielded === play.shielded && next.holding === play.holding && next.retryAt === play.retryAt;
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
