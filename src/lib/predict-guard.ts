/**
 * «Protección equilibrada» for Doble o Nada (private test): rules that close an open play early.
 * Pure integer micro-USDC logic plus a per-wallet browser record. The wallet itself signs the normal early close
 * while a screen listing the play is open; no server-side signer and no new permission exist for this.
 */
export const GUARD_TEST_EMAILS = ["packratagent@gmail.com", "locbassman@gmail.com"] as const;
export const GUARD = {
  /** Start trailing at +20%; retain 60% of the highest observed profit. */
  shieldBps: 12_000n,
  retainedProfitBps: 6_000n,
  /** Stop loss at cost −35%. No quote below this floor may be signed. */
  stopBps: 6_500n,
  graceMs: 25_000, retryMs: 10_000, maxAttempts: 5,
} as const;

export type GuardAction = "take" | "even" | "stop" | "trail";
export type GuardPlay = { armedAt: number; shielded: boolean; peakMicro?: string; done?: GuardAction; lockUntil?: number; attempts?: number; soldMicro?: string; closeNotice?: import("./predict-close-notices").CloseNoticeInput; noticeSaved?: boolean };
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
  return { shield: pct(costMicro, GUARD.shieldBps), stop: pct(costMicro, GUARD.stopBps) };
}

export function guardTrailFloor(cost: bigint, peak: bigint): bigint | null {
  if (cost <= 0n || peak < guardLevels(cost).shield) return null;
  return cost + pct(peak - cost, GUARD.retainedProfitBps);
}

/** Track the observed sell value, never the winning-side probability or potential prize. */
export function guardDecision(i: { cost: bigint; value: bigint | null; shielded: boolean; peak?: bigint; armedAt: number; now: number; closeTime: number | null; seconds: number | null }): { action: GuardAction | null; shielded: boolean; peak: bigint; floor: bigint | null } {
  const previous = i.peak ?? 0n;
  if (i.value === null || i.cost <= 0n || !i.closeTime || !i.seconds || !guardRound(i.seconds)) return { action: null, shielded: i.shielded, peak: previous, floor: null };
  const peak = i.value > previous ? i.value : previous;
  const floor = guardTrailFloor(i.cost, peak);
  const shielded = floor !== null;
  const result = { shielded, peak, floor };
  const left = i.closeTime * 1000 - i.now;
  if (left <= guardPauseMs(i.seconds) || i.now - i.armedAt < GUARD.graceMs) return { action: null, ...result };
  if (floor !== null) return { action: i.value <= floor ? "trail" : null, ...result };
  return { action: i.value <= guardLevels(i.cost).stop ? "stop" : null, ...result };
}

/** Recheck executable bids before signing; a sharp fall below the floor leaves the play open. */
export function guardConfirms(action: GuardAction, cost: bigint, estimate: bigint | null, floor: bigint | null = null): boolean {
  if (estimate === null || cost <= 0n) return false;
  if (action === "trail") return floor !== null && floor > cost && estimate >= floor;
  if (action === "stop") return estimate >= guardLevels(cost).stop && estimate <= cost;
  // Historical actions stay readable in receipts, but must not execute under the new profile.
  return false;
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
