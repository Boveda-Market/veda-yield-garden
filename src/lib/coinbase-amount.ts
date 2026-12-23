import { FEE_TIERS, withdrawFee } from "@/lib/fees";

const CENT = 10_000n;
/** Coinbase's preset accepts cents. Search each tier: fees drop at boundaries, so global binary search is unsafe. */
export function maxCoinbaseAmount(balance: bigint): bigint {
  if (balance <= 0n) return 0n;
  let best = 0n;
  for (const [i, tier] of FEE_TIERS.entries()) {
    const affordable = ((balance + 1n) * 10_000n - 1n) / (10_000n + tier.bps.withdraw);
    const next = FEE_TIERS[i + 1];
    const upper = next && affordable >= next.min ? next.min - 1n : affordable;
    const candidate = upper / CENT * CENT;
    if (candidate >= tier.min && candidate > best && candidate + withdrawFee(candidate) <= balance) best = candidate;
  }
  return best;
}

export function coinbaseAmountUnits(value: string): bigint | null {
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(value)) return null;
  const [whole = "0", fraction = ""] = value.split(".");
  const units = BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, "0"));
  return units > 0n ? units : null;
}
export const coinbaseAmountText = (units: bigint) => `${units / 1_000_000n}.${(units % 1_000_000n / CENT).toString().padStart(2, "0")}`;
export function coinbasePortion(maximum: bigint, percent: number): string {
  return coinbaseAmountText(maximum * BigInt(percent) / 100n / CENT * CENT);
}