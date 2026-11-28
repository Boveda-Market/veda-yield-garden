import { z } from "zod";
import { withdrawFee } from "@/lib/fees";
import { solanaAddressSchema } from "@/lib/solana-data";

export const PYUSD_DESTINATIONS = ["venmo", "paypal"] as const;
export type PyusdDestination = (typeof PYUSD_DESTINATIONS)[number];
export const PYUSD_PAIR = { depositCoin: "usdc", depositNetwork: "solana", settleCoin: "pyusd", settleNetwork: "solana" } as const;
export const WITHDRAW_MAX = 5_000_000_000n;
export const destinationName = (d: PyusdDestination) => d === "venmo" ? "Venmo" : "PayPal";
export const decimalAmount = z.string().regex(/^\d{1,5}(\.\d{1,6})?$/);
export function dollarUnits(value: string): bigint | null {
  if (!decimalAmount.safeParse(value).success) return null;
  const [whole = "0", fraction = ""] = value.split(".");
  const units = BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, "0"));
  return units > 0n && units <= WITHDRAW_MAX ? units : null;
}
export const unitDollars = (v: bigint) => `${v / 1_000_000n}.${(v % 1_000_000n).toString().padStart(6, "0")}`;
export function withdrawalAmounts(value: string) {
  const gross = dollarUnits(value);
  if (!gross) throw new Error("El monto debe ser mayor que cero y no superar $5,000.");
  const fee = withdrawFee(gross);
  return { gross, fee, net: gross - fee };
}
/** Addresses alone cannot identify a coin/network; the receiving app must also explicitly support this pair. */
export const compatibleAddress = (value: string) => solanaAddressSchema.safeParse(value.trim()).success;
export function providerAmountAllowed(net: string, min: string, max: string) {
  const n = Number(net), lo = Number(min), hi = Number(max);
  return Number.isFinite(n) && Number.isFinite(lo) && Number.isFinite(hi) && n >= lo && n <= hi && n > 0;
}
export function withdrawalOutcome(status: string): "settled" | "refunded" | null {
  // "refund" means a refund is underway, not money returned.
  return status === "settled" || status === "refunded" ? status : null;
}
export const hasProviderDeposit = (status: string) => ["pending", "processing", "settling", "settled", "refund", "refunding", "refunded", "review"].includes(status);
export const quoteFresh = (expiresAt: string, now: number) => Number.isFinite(Date.parse(expiresAt)) && Date.parse(expiresAt) > now + 15_000;