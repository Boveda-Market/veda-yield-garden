import { z } from "zod";
import type { CustomFeeMode, CustomQuote } from "./custom-positions";

export const CUSTOM_REPLACEMENT_WIDTH = 69;
export const needsCustomReplacement = (program: string, lower: number, upper: number) => program === "dlmm" && Number.isSafeInteger(lower) && Number.isSafeInteger(upper) && upper >= lower && upper - lower + 1 > 70;
export const replacementRange = (active: number) => ({ lower: active - 34, upper: active + 34 });
const address = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
const raw = z.string().regex(/^\d+$/);
export const replacementSchema = z.object({
  version: z.literal(1), phase: z.enum(["closing", "ready", "opening", "completed"]),
  pool: address, pair: z.string().max(100), quote: z.enum(["SOL", "USDC"]), feeMode: z.enum(["harvest", "compound"]),
  closeSignature: z.string().optional(), budgetRaw: raw.optional(), harvestedRaw: raw,
  target: address.optional(), lower: z.number().int().optional(), openSignature: z.string().optional(),
}).strict();
export type CustomReplacement = z.infer<typeof replacementSchema>;
export function newReplacement(pool: string, pair: string, quote: CustomQuote, feeMode: CustomFeeMode, harvestedRaw: string): CustomReplacement {
  return replacementSchema.parse({ version: 1, phase: "closing", pool, pair, quote, feeMode, harvestedRaw });
}
/** Only the confirmed close's positive quote delta funds the next position. Fees stay out in Swap fees. */
export function replacementBudget(delta: bigint, harvestedRaw: string) {
  const harvest = BigInt(harvestedRaw);
  if (delta <= 0n || harvest < 0n || harvest >= delta) throw new Error("Cierre sin capital verificable");
  return (delta - harvest).toString();
}
/** A failed/opening receipt never sends the close again. */
export const replacementRetryPhase = (phase: CustomReplacement["phase"]) => phase === "opening" ? "ready" as const : phase;