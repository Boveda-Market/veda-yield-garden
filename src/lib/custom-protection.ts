import type { CustomQuote } from "./custom-positions";

/** All monetary values are integer quote units. Configuration never grants a signer. */
export type CustomProtection = {
  enabled: boolean; quote: CustomQuote; initialRaw: string; earnedRaw: string;
  floorBps: -2000 | 0 | 2000; status: "watching" | "exiting" | "blocked" | "closed";
  breachAt: number | null; checkedAt: number | null; valueRaw: string | null;
  creditedSignature: string | null; alerted: boolean;
  pool?: string; program?: "dlmm" | "dlmm-pro"; pair?: string;
  /** Last pool price seen by the watch, in pair money per whole coin (display and take-profit only). */
  price?: number;
  takeProfit?: CustomTakeProfit | null;
  exitReason?: "take-profit" | "trailing-floor";
  /** High-water total (position + confirmed harvests) and protected amount; legacy fixed floors are ignored. */
  peakRaw?: string;
  trailingFloorRaw?: string | null;
};
/** Owner-set price goal: `target` and `base` are pool prices in pair money per whole coin; `pct` is kept for display. */
export type CustomTakeProfit = { target: number; base: number; pct: number | null; hitAt: number | null };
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

/** Two valid observations, no future samples and no automatic reopening after a stop. */
export function observeProtection(p: CustomProtection, valueRaw: string, now: number, price?: number | null): { state: CustomProtection; exit: boolean } {
  if (!p.enabled || p.status === "closed") return { state: p, exit: false };
  if (p.status !== "watching") return { state: p, exit: true };
  if (!/^\d+$/.test(valueRaw) || !Number.isFinite(now) || (p.checkedAt !== null && now <= p.checkedAt)) throw new Error("Lectura no válida");
  const continuous = p.checkedAt !== null && now - p.checkedAt <= PROTECTION_MAX_GAP_MS;
  // Take profit follows the pool price only: a missing or invalid price never counts as reaching the goal.
  const seen = typeof price === "number" && Number.isFinite(price) && price > 0 ? price : null;
  const tp = p.takeProfit ?? null;
  const hitAt = tp && seen !== null && seen >= tp.target ? (continuous ? tp.hitAt ?? now : now) : null;
  const take = hitAt !== null && now - hitAt >= PROTECTION_CONFIRM_MS;
  const initial = BigInt(p.initialRaw), total = BigInt(valueRaw) + BigInt(p.earnedRaw);
  const previousPeak = BigInt(p.peakRaw ?? p.initialRaw);
  const peak = total > previousPeak ? total : previousPeak;
  // No initial stop: arm at +60%, keep 80% of peak profit, never lower an armed floor.
  const previousFloor = p.trailingFloorRaw != null ? BigInt(p.trailingFloorRaw) : null;
  const candidate = peak * 100n >= initial * 160n ? initial + (peak - initial) * 80n / 100n : null;
  const floor = previousFloor !== null && (candidate === null || previousFloor > candidate) ? previousFloor : candidate;
  const breachAt = floor !== null && total <= floor ? (continuous && previousFloor !== null ? p.breachAt ?? now : now) : null;
  const trail = breachAt !== null && now - breachAt >= PROTECTION_CONFIRM_MS;
  const exit = take || trail;
  const reason = take && (!trail || hitAt! <= breachAt!) ? "take-profit" as const : "trailing-floor" as const;
  return { state: { ...p, peakRaw: peak.toString(), trailingFloorRaw: floor?.toString() ?? null, breachAt, checkedAt: now, valueRaw, ...(seen !== null ? { price: seen } : {}), ...(tp ? { takeProfit: { ...tp, hitAt } } : {}), ...(exit ? { exitReason: reason } : {}), status: exit ? "exiting" : "watching" }, exit };
}

/** Goal from an exact price or a % rise over the current pool price; it must sit above the current price. */
export function takeProfitTarget(current: number, input: { pct?: number | undefined; price?: string | undefined }): number | null {
  if (!Number.isFinite(current) || current <= 0) return null;
  const target = input.price !== undefined ? (/^\d{1,12}(\.\d{1,12})?$/.test(input.price) ? Number(input.price) : NaN)
    : input.pct !== undefined && input.pct > 0 ? current * (1 + input.pct / 100) : NaN;
  return Number.isFinite(target) && target > current ? target : null;
}
/** Four significant digits without exponent notation, so tiny coin prices stay readable. */
export function priceText(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "—";
  return n >= 1 ? n.toFixed(4) : n.toFixed(Math.min(14, 3 - Math.floor(Math.log10(n))));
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