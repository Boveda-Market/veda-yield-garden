import type { CustomQuote } from "./custom-positions";

/** All monetary values are integer quote units. Configuration never grants a signer. */
export type CustomProtection = {
  enabled: boolean; quote: CustomQuote; initialRaw: string; earnedRaw: string;
  floorBps: -2000 | 0 | 2000; status: "watching" | "exiting" | "blocked" | "closed";
  breachAt: number | null; checkedAt: number | null; valueRaw: string | null;
  creditedSignature: string | null; alerted: boolean;
  pool?: string; program?: "dlmm" | "dlmm-pro"; pair?: string;
};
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
  return { enabled: true, quote, initialRaw, earnedRaw: "0", floorBps: -2000, status: "watching", breachAt: null, checkedAt: null, valueRaw: null, creditedSignature: null, alerted: false };
}

/** Two valid observations, no future samples and no automatic reopening after a stop. */
export function observeProtection(p: CustomProtection, valueRaw: string, now: number): { state: CustomProtection; exit: boolean } {
  if (!p.enabled || p.status === "closed") return { state: p, exit: false };
  if (p.status !== "watching") return { state: p, exit: true };
  if (!/^\d+$/.test(valueRaw) || !Number.isFinite(now) || (p.checkedAt !== null && now <= p.checkedAt)) throw new Error("Lectura no válida");
  const total = BigInt(valueRaw) + BigInt(p.earnedRaw), initial = BigInt(p.initialRaw);
  const floorBps = total * 100n >= initial * 140n ? 2000 : total * 100n >= initial * 120n && p.floorBps < 0 ? 0 : p.floorBps;
  const under = total * 10_000n <= initial * BigInt(10_000 + floorBps);
  const continuous = p.checkedAt !== null && now - p.checkedAt <= PROTECTION_MAX_GAP_MS;
  const breachAt = under ? (continuous ? p.breachAt ?? now : now) : null;
  const exit = breachAt !== null && now - breachAt >= PROTECTION_CONFIRM_MS;
  return { state: { ...p, floorBps, breachAt, checkedAt: now, valueRaw, status: exit ? "exiting" : "watching" }, exit };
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