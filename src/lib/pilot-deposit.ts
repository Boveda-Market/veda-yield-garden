import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { depositAmountSchema } from "@/lib/deposit-simulation";

/** Mainnet deposits within the validated amount range; exit authorization is separate. */
export const PILOT_VAULTS = ["sol", "met", "gta6", "dcty", "trump", "btc"] as const;

/** Public vaults plus the operator-only pilot (accepted by the schema; the server refuses it for any non-operator wallet). */
export const DEPOSIT_VAULTS = [...PILOT_VAULTS, "nvda"] as const;

export const pilotInput = z.object({ wallet: solanaAddressSchema, vaultId: z.enum(DEPOSIT_VAULTS), amount: depositAmountSchema, position: solanaAddressSchema.optional(), migrate: z.literal(true).optional() }).strict();
export const signatureInput = z.object({ signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/) }).strict();

export type PreparedPilot = { transaction: string; lastValidBlockHeight: number; position: string };
export type PilotStatus = "pending" | "confirmed" | "finalized" | "failed";
/** "expired": the signed operation can no longer land and nothing moved, so asking for a new approval is safe. */
export type TrackedStatus = PilotStatus | "expired";
export const trackInput = z.object({ signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/), signed: z.string().regex(/^[A-Za-z0-9+/]+={0,2}$/).max(2400).optional() }).strict();

/**
 * An unseen transaction is only "expired" when its blockhash is invalid on both the confirmed and the finalized chain:
 * a hash too new for the finalized chain is still valid on the confirmed one, so it stays "live".
 */
export function unseenVerdict(validConfirmed: boolean, validFinalized: boolean): "live" | "expired" {
  return validConfirmed || validFinalized ? "live" : "expired";
}

/** Upstream hiccups worth one more server-side attempt; balance, range and existing-position answers go back at once. */
export function transientPreparation(result: { success: boolean; stage?: string; message?: string; outOfRange?: boolean | undefined; existingPosition?: string | undefined; availableMicro?: string | undefined }): boolean {
  const poolReadFailed = result.stage === "pool" && (result.message === "No se pudo preparar el depósito en esta bóveda. No se firmó ni envió nada." || result.message === "No se pudo completar esta etapa de la simulación. No se firmó ni envió ninguna transacción.");
  return !result.success && (poolReadFailed || result.stage === "jupiter" || result.stage === "simulation") && !result.outOfRange && !result.existingPosition && result.availableMicro == null;
}

/** Wallets that signed a transaction: the first `required` account keys (fee payer first, co-signers after). */
export function signerKeys(keys: readonly string[], required: number): string[] {
  return keys.slice(0, Math.max(0, required));
}
