import { z } from "zod";
import { withdrawFee } from "@/lib/fees";
import { dollarUnits } from "@/lib/stablecoin-withdraw";

/** MoneyGram Ramps cash pickup (cash-out) and cash deposit (cash-in): shared, browser-safe rules. */
export const MONEYGRAM_FLOWS = ["cash-out", "cash-in"] as const;
export type MoneygramFlow = (typeof MONEYGRAM_FLOWS)[number];
export const MONEYGRAM_DEVNET_USDC = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
export const MONEYGRAM_DEVNET_RPC = "https://api.devnet.solana.com";
/** Smallest cash pickup Bóveda Market starts; MoneyGram applies its own limits per country inside its window. */
export const MONEYGRAM_MIN_UNITS = 10_000_000n;

/** Test keys never move real money, so only the operator may open the window until the live key is installed. */
export function moneygramAllowed(sandbox: boolean, operator: boolean) { return !sandbox || operator; }

/** The reviewed amount is the gross; the tiered withdrawal fee comes out of it, never on top. Test mode has no fee account. */
export function moneygramCashout(amount: string, sandbox: boolean) {
  const gross = dollarUnits(amount);
  if (!gross || gross < MONEYGRAM_MIN_UNITS) return null;
  const fee = sandbox ? 0n : withdrawFee(gross);
  return { gross, fee, net: gross - fee };
}

/** Only MoneyGram's own HTTPS widget page may be framed; the address comes from the session response. */
export function moneygramWidgetUrl(value: string, mode: "off-ramp" | "on-ramp" | "view"): string | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  const host = url.hostname;
  if (url.protocol !== "https:" || url.port || url.username || url.password || !(host === "xramps.moneygram.com" || host.endsWith(".xramps.moneygram.com"))) return null;
  // The session answer always carries mode=off-ramp; replace it, never append a second one.
  // Reopening an operation keeps the address as issued; the view request travels in the window configuration.
  if (mode !== "view") url.searchParams.set("mode", mode);
  return url.toString();
}

/** Exact decimal-string parsing to six-decimal units; floats could round an amount. */
export function usdcUnits(amount: string, decimals = 6): bigint | null {
  if (!/^\d{1,12}(\.\d+)?$/.test(amount)) return null;
  const [whole = "0", fraction = ""] = amount.split(".");
  if (fraction.length > decimals && /[1-9]/.test(fraction.slice(decimals))) return null;
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt((fraction.slice(0, decimals) || "0").padEnd(decimals, "0"));
}

export const moneygramSignSchema = z.object({
  to: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  amount: z.string().regex(/^\d{1,12}(\.\d{1,9})?$/),
  tokenAddress: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),
  tokenDecimals: z.literal(6),
  requiredNetwork: z.enum(["mainnet", "testnet"]),
});
export type MoneygramSign = z.infer<typeof moneygramSignSchema>;

/** What the person should be told, from MoneyGram's reconciled status (never from the unverified notice alone). */
export type MoneygramNotice = "cash_ready" | "cash_collected" | "refunded" | "failed" | "cash_received" | "dollars_arrived";
export function moneygramNotice(flow: MoneygramFlow, status: string): MoneygramNotice | null {
  if (status === "failed" || status === "refund_failed") return "failed";
  if (flow === "cash-out") return status === "completed" ? "cash_ready" : status === "paid_out" ? "cash_collected" : status === "refunded" ? "refunded" : null;
  return status === "funds_received" ? "cash_received" : status === "completed" ? "dollars_arrived" : null;
}
/** Once MoneyGram has the dollars (or the flow ended) the same operation must never be paid again. */
export const moneygramPayable = (status: string) => ["opened", "created", "validated", "pending_kyc", "pending_commit", "committed", "awaiting_funds"].includes(status);
