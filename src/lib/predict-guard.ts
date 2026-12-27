/**
 * «Protección equilibrada» for Doble o Nada (private test): rules that close an open play early.
 * Pure integer micro-USDC logic plus a per-wallet browser record. The wallet itself signs the normal early close
 * while a screen listing the play is open; no server-side signer and no new permission exist for this.
 */
export const GUARD_TEST_EMAILS = ["packratagent@gmail.com", "locbassman@gmail.com"] as const;
export const GUARD = {
  /** Take profit when the sell value reaches cost +35%. */
  targetBps: 13_500n,
  /** At cost +25% the stop moves up to break-even. */
  shieldBps: 12_500n,
  /** Stop loss at cost −20%. */
  stopBps: 8_000n,
  /** Lowest real order-book estimate accepted before signing each kind of close. */
  minTakeBps: 13_000n, minEvenBps: 9_500n, minStopBps: 6_500n,
  /** Above this a "break-even" close is no longer needed. */
  maxEvenBps: 10_500n,
  graceMs: 25_000, retryMs: 10_000, maxAttempts: 5,
} as const;

export type GuardAction = "take" | "even" | "stop";
export type GuardPlay = { armedAt: number; shielded: boolean; done?: GuardAction; lockUntil?: number; attempts?: number; soldMicro?: string };
export type GuardState = { on: boolean; plays: Record<string, GuardPlay> };

const pct = (cost: bigint, bps: bigint) => cost * bps / 10_000n;

export function guardEligible(email: string | null | undefined): boolean {
  const e = email?.trim().toLowerCase();
  return !!e && (GUARD_TEST_EMAILS as readonly string[]).includes(e);
}

/** Only 5- and 15-minute rounds. */
export const guardRound = (seconds: number | null) => seconds === 300 || seconds === 900;

/** No automatic close in the last stretch, when bids thin out. */
export const guardPauseMs = (seconds: number) => seconds === 900 ? 120_000 : 30_000;

export function guardLevels(costMicro: bigint) {
  return { target: pct(costMicro, GUARD.targetBps), shield: pct(costMicro, GUARD.shieldBps), stop: pct(costMicro, GUARD.stopBps) };
}

/** What the rule asks for with the reported sell value; the real estimate must still confirm it before signing. */
export function guardDecision(i: { cost: bigint; value: bigint | null; shielded: boolean; armedAt: number; now: number; closeTime: number | null; seconds: number | null }): { action: GuardAction | null; shielded: boolean } {
  if (i.value === null || i.cost <= 0n || !i.closeTime || !i.seconds || !guardRound(i.seconds)) return { action: null, shielded: i.shielded };
  const l = guardLevels(i.cost);
  const shielded = i.shielded || i.value >= l.shield;
  const left = i.closeTime * 1000 - i.now;
  if (left <= guardPauseMs(i.seconds)) return { action: null, shielded };
  if (i.value >= l.target) return { action: "take", shielded };
  if (i.now - i.armedAt < GUARD.graceMs) return { action: null, shielded };
  if (shielded) return { action: i.value <= i.cost ? "even" : null, shielded };
  return { action: i.value <= l.stop ? "stop" : null, shielded };
}

/** The venue has no price limit, so the close is signed only when the live bids pay inside the rule's band. */
export function guardConfirms(action: GuardAction, cost: bigint, estimate: bigint | null): boolean {
  if (estimate === null) return false;
  if (action === "take") return estimate >= pct(cost, GUARD.minTakeBps);
  if (action === "even") return estimate >= pct(cost, GUARD.minEvenBps) && estimate <= pct(cost, GUARD.maxEvenBps);
  return estimate >= pct(cost, GUARD.minStopBps) && estimate <= pct(cost, GUARD.stopBps);
}

const key = (wallet: string) => `boveda:predict-guard:${wallet}`;
const EMPTY: GuardState = { on: false, plays: {} };
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; state: GuardState }>();

export function readGuard(wallet: string | null | undefined): GuardState {
  if (!wallet || typeof localStorage === "undefined") return EMPTY;
  let raw: string | null = null;
  try { raw = localStorage.getItem(key(wallet)); } catch { return EMPTY; }
  const hit = cache.get(wallet);
  if (hit && hit.raw === raw) return hit.state;
  let state = EMPTY;
  try { const v = raw ? JSON.parse(raw) as Partial<GuardState> : null; if (v && typeof v.on === "boolean" && v.plays && typeof v.plays === "object") state = { on: v.on, plays: v.plays }; } catch { state = EMPTY; }
  cache.set(wallet, { raw, state });
  return state;
}

export function writeGuard(wallet: string, update: (s: GuardState) => GuardState) {
  const next = update(readGuard(wallet));
  // Forget plays from earlier days so the record stays small.
  const plays = Object.fromEntries(Object.entries(next.plays).filter(([, p]) => Date.now() - p.armedAt < 86_400_000));
  try { localStorage.setItem(key(wallet), JSON.stringify({ on: next.on, plays })); } catch { /* storage unavailable: the guard simply stays off */ }
  listeners.forEach((l) => l());
}

export const subscribeGuard = (l: () => void) => { listeners.add(l); const s = () => l(); window.addEventListener("storage", s); return () => { listeners.delete(l); window.removeEventListener("storage", s); }; };
