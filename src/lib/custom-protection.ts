import type { CustomQuote } from "./custom-positions";

/** All monetary values are integer quote units. Configuration never grants a signer. */
export type CustomProtection = {
  enabled: boolean; quote: CustomQuote; initialRaw: string; earnedRaw: string;
  floorBps: -2000 | 0 | 2000; status: "watching" | "exiting" | "blocked" | "closed";
  breachAt: number | null; checkedAt: number | null; valueRaw: string | null;
  creditedSignature: string | null; alerted: boolean;
  pool?: string; program?: "dlmm" | "dlmm-pro"; pair?: string;
  /** Last pool price seen by the watch, in pair money per whole coin (informational only). */
  price?: number;
  takeProfit?: CustomTakeProfit | null;
  exitReason?: "take-profit" | "trailing-floor";
  /** High-water total (position + confirmed harvests) and protected amount; legacy fixed floors are ignored. */
  peakRaw?: string;
  trailingFloorRaw?: string | null;
};
/**
 * Owner-set PnL ladder: every `stepPct` of total gain (position + confirmed harvests vs. starting capital) harvests the
 * pending fees once and leaves liquidity open. `level` is the last step already harvested; `pendingLevel` is the step of a
 * harvest in flight. Legacy price goals (no `stepPct`) are ignored and never close a position.
 */
export type CustomTakeProfit = { stepPct: number; level: number; hitAt: number | null; pendingLevel?: number | null; /** Fees were under the minimum: do not try this step again before this time. */ retryAt?: number | null };
export const TAKE_PROFIT_SMALL_WAIT_MS = 10 * 60_000;
export const TAKE_PROFIT_STEP_MIN = 5, TAKE_PROFIT_STEP_MAX = 1000;
export function stepTakeProfit(p: { takeProfit?: unknown } | null | undefined): CustomTakeProfit | null {
  const t = p?.takeProfit as Partial<CustomTakeProfit> | null | undefined;
  if (!t || !Number.isInteger(t.stepPct) || !Number.isInteger(t.level)) return null;
  return t.stepPct! >= TAKE_PROFIT_STEP_MIN && t.stepPct! <= TAKE_PROFIT_STEP_MAX && t.level! >= 0 ? t as CustomTakeProfit : null;
}
/** Whole PnL steps reached by `total` over `initial`, in integer units (exactly +30% counts as one 30% step). */
export function takeProfitLevel(initial: bigint, total: bigint, stepPct: number): number {
  if (!Number.isInteger(stepPct) || stepPct < TAKE_PROFIT_STEP_MIN || stepPct > TAKE_PROFIT_STEP_MAX || initial <= 0n || total <= initial) return 0;
  const level = (total - initial) * 100n / (initial * BigInt(stepPct));
  return level > 1_000_000n ? 1_000_000 : Number(level);
}
export const PROTECTION_CONFIRM_MS = 100_000;
export const PROTECTION_MAX_GAP_MS = 5 * 60_000;

export function protectionAmount(text: string, quote: CustomQuote): bigint | null {
  const decimals = quote === "SOL" ? 9 : 6;
  if (!/^\d{1,12}(\.\d{1,9})?$/.test(text)) return null;
  const [whole = "0", fraction = ""] = text.split(".");
  if (fraction.length > decimals) return null;
  const raw = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0") || "0");
  return raw > 0n ? raw : null;
}
export function protectionDisplay(raw: string, quote: CustomQuote) {
  const decimals = quote === "SOL" ? 9 : 6, scale = 10n ** BigInt(decimals), n = BigInt(raw);
  return `${n / scale}.${(n % scale).toString().padStart(decimals, "0")}`;
}
export function newProtection(initialRaw: string, quote: CustomQuote): CustomProtection {
  if (!/^\d+$/.test(initialRaw) || BigInt(initialRaw) <= 0n) throw new Error("Capital no válido");
  return { enabled: true, quote, initialRaw, earnedRaw: "0", floorBps: -2000, peakRaw: initialRaw, trailingFloorRaw: null, status: "watching", breachAt: null, checkedAt: null, valueRaw: null, creditedSignature: null, alerted: false };
}

/**
 * Two valid observations, no future samples and no automatic reopening after a stop. Only the trailing floor exits;
 * `harvestLevel` is the confirmed Take Profit step whose fees should be harvested with liquidity left open.
 */
export function observeProtection(p: CustomProtection, valueRaw: string, now: number, price?: number | null): { state: CustomProtection; exit: boolean; harvestLevel: number | null } {
  if (!p.enabled || p.status === "closed") return { state: p, exit: false, harvestLevel: null };
  if (p.status !== "watching") return { state: p, exit: true, harvestLevel: null };
  if (!/^\d+$/.test(valueRaw) || !Number.isFinite(now) || (p.checkedAt !== null && now <= p.checkedAt)) throw new Error("Lectura no válida");
  const continuous = p.checkedAt !== null && now - p.checkedAt <= PROTECTION_MAX_GAP_MS;
  const seen = typeof price === "number" && Number.isFinite(price) && price > 0 ? price : null;
  const initial = BigInt(p.initialRaw), total = BigInt(valueRaw) + BigInt(p.earnedRaw);
  // Take profit is a PnL ladder on the same total as the floor: a new step needs two consecutive checks and only harvests fees.
  const tp = stepTakeProfit(p);
  const reached = tp ? takeProfitLevel(initial, total, tp.stepPct) : 0;
  const hitAt = tp && reached > tp.level ? (continuous ? tp.hitAt ?? now : now) : null;
  const previousPeak = BigInt(p.peakRaw ?? p.initialRaw);
  const peak = total > previousPeak ? total : previousPeak;
  // No initial stop: arm at +60%, keep 80% of peak profit, never lower an armed floor.
  const previousFloor = p.trailingFloorRaw != null ? BigInt(p.trailingFloorRaw) : null;
  const candidate = peak * 100n >= initial * 160n ? initial + (peak - initial) * 80n / 100n : null;
  const floor = previousFloor !== null && (candidate === null || previousFloor > candidate) ? previousFloor : candidate;
  const breachAt = floor !== null && total <= floor ? (continuous && previousFloor !== null ? p.breachAt ?? now : now) : null;
  const trail = breachAt !== null && now - breachAt >= PROTECTION_CONFIRM_MS;
  const exit = trail;
  const harvestLevel = !exit && hitAt !== null && now - hitAt >= PROTECTION_CONFIRM_MS ? reached : null;
  return { state: { ...p, peakRaw: peak.toString(), trailingFloorRaw: floor?.toString() ?? null, breachAt, checkedAt: now, valueRaw, ...(seen !== null ? { price: seen } : {}), ...(tp ? { takeProfit: { ...tp, hitAt } } : {}), ...(exit ? { exitReason: "trailing-floor" as const } : {}), status: exit ? "exiting" : "watching" }, exit, harvestLevel };
}

/** Credit a harvest once, capped by the real on-chain delta, never by an optimistic quote. */
export function creditProtection(p: CustomProtection, signature: string, harvestRaw: string, verifiedDelta: bigint): CustomProtection {
  if (p.creditedSignature === signature) return p;
  const harvest = BigInt(harvestRaw);
  if (harvest < 0n) throw new Error("Cosecha no válida");
  const received = verifiedDelta < 0n ? 0n : verifiedDelta;
  const credit = harvest < received ? harvest : received;
  return { ...p, earnedRaw: (BigInt(p.earnedRaw) + credit).toString(), creditedSignature: signature };
}