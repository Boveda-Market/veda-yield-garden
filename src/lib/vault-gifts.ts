import { z } from "zod";
import { GAS_VAULT_TARGET_LAMPORTS, refillCharge } from "@/lib/gas-refill";
import { isDlmmVault, solanaAddressSchema } from "@/lib/solana-data";

/** Gift rules approved by the owner: from $5, no expiry, and no activation charge (the reserve is priced by refillCharge like any other). */
export const GIFT_MIN_MICRO = 5_000_000n;
export const GIFT_MAX_MICRO = 5_000_000_000n;
export const GIFT_ACTIVATION_FEE_MICRO = 0n;

/** Network cost the treasury pays for a claim or cancellation: up to 3 signatures (treasury, custody, friend)
 * at 5,000 lamports each, the 10,000-lamport priority tip and a small margin. */
export const GIFT_TREASURY_FEE_ALLOWANCE_LAMPORTS = 30_000n;
export function giftTreasuryFeeWithinAllowance(beforeLamports: bigint, afterLamports: bigint): boolean {
  return afterLamports >= beforeLamports - GIFT_TREASURY_FEE_ALLOWANCE_LAMPORTS;
}

export type VaultGiftStatus = "awaiting_funding" | "funding" | "pending" | "claiming" | "cancelling" | "claimed" | "cancelled" | "review";

const amount = z.string().regex(/^\d+(\.\d{1,6})?$/, "Escribe un importe válido.");
/** Any range vault parses; who may send a pilot vault is decided server-side (canSendGiftVault). */
const vault = z.string().refine(isDlmmVault, "Esta bóveda aún no está disponible para regalos.");
const id = z.string().uuid();
const claimToken = z.string().regex(/^[A-Za-z0-9_-]{43,128}$/);
const signature = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,90}$/);

export const vaultGiftQuoteInput = z.object({ vault, amount }).strict();
export const createVaultGiftInput = vaultGiftQuoteInput.extend({
  id,
  wallet: solanaAddressSchema,
  claimToken,
  message: z.string().max(280).default(""),
  recipientEmail: z.string().trim().toLowerCase().email().max(254).optional(),
}).strict();
export const vaultGiftIdInput = z.object({ id }).strict();
export const confirmVaultGiftInput = z.object({ id, signature }).strict();
export const vaultGiftTokenInput = z.object({ token: claimToken }).strict();
export const prepareVaultGiftClaimInput = z.object({ token: claimToken, wallet: solanaAddressSchema }).strict();
export const confirmVaultGiftClaimInput = z.object({ token: claimToken, signature }).strict();

export function parseGiftAmount(value: string): bigint {
  const parsed = amount.safeParse(value);
  if (!parsed.success) throw new Error("Escribe un importe válido.");
  const [whole = "0", fraction = ""] = parsed.data.split(".");
  const micro = BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, "0"));
  if (micro < GIFT_MIN_MICRO) throw new Error("El regalo mínimo es $5.");
  if (micro > GIFT_MAX_MICRO) throw new Error("El regalo máximo es $5,000.");
  return micro;
}

export function giftReserveLamports(vaultId: string): bigint {
  if (!isDlmmVault(vaultId)) throw new Error("Esta bóveda aún no está disponible para regalos.");
  return GAS_VAULT_TARGET_LAMPORTS;
}

export function giftQuoteBreakdown(amountMicro: bigint, reserveMarketMicro: bigint) {
  if (amountMicro < GIFT_MIN_MICRO || amountMicro > GIFT_MAX_MICRO || reserveMarketMicro <= 0n) throw new Error("Cotización inválida");
  const reserveChargeMicro = refillCharge(reserveMarketMicro);
  return {
    amountMicro,
    reserveMarketMicro,
    reserveChargeMicro,
    activationFeeMicro: GIFT_ACTIVATION_FEE_MICRO,
    totalMicro: amountMicro + reserveChargeMicro,
  };
}

export function newVaultGiftClaimToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** A prepared refund that never landed may be retried only once the network says it expired or failed; one without a stored attempt is freed after 3 minutes. */
export function staleGiftCancellation(receipt: "pending" | "confirmed" | "expired" | "failed" | null, ageMs: number): boolean {
  return receipt === null ? ageMs >= 3 * 60_000 : receipt === "expired" || receipt === "failed";
}

export function canCancelGift(status: VaultGiftStatus): boolean {
  return status === "pending";
}

export function giftFundingDeltasMatch(amountMicro: bigint, reserveChargeMicro: bigint, reserveLamports: bigint, delta: { senderMicro: bigint; custodyMicro: bigint; treasuryMicro: bigint; custodyLamports: bigint | null }): boolean {
  return delta.senderMicro === -(amountMicro + reserveChargeMicro) && delta.custodyMicro === amountMicro && delta.treasuryMicro === reserveChargeMicro && delta.custodyLamports === reserveLamports;
}

export function giftCancellationDeltasMatch(amountMicro: bigint, reserveChargeMicro: bigint, reserveLamports: bigint, delta: { senderMicro: bigint; custodyMicro: bigint; treasuryMicro: bigint; custodyLamports: bigint | null }): boolean {
  return delta.senderMicro === amountMicro + reserveChargeMicro && delta.custodyMicro === -amountMicro && delta.treasuryMicro === -reserveChargeMicro && delta.custodyLamports === -reserveLamports;
}

/** Claim receipt: the custody hands the exact dollars and the pre-paid native reserve to the friend, nothing else. */
export function giftClaimDeltasMatch(amountMicro: bigint, reserveLamports: bigint, delta: { friendMicro: bigint; custodyMicro: bigint; treasuryMicro: bigint; custodyLamports: bigint | null; friendLamports: bigint | null }): boolean {
  return delta.friendMicro === amountMicro && delta.custodyMicro === -amountMicro && delta.treasuryMicro === 0n && delta.custodyLamports === -reserveLamports && delta.friendLamports === reserveLamports;
}

/** What a link holder may see: never wallets, signatures or the sender's account id. */
export type PublicGiftState = "pending" | "claiming" | "claimed" | "cancelled" | "unavailable";
export function publicGiftState(status: VaultGiftStatus): PublicGiftState {
  if (status === "pending" || status === "claiming" || status === "claimed" || status === "cancelled") return status;
  return "unavailable";
}
export type PublicVaultGift = { state: PublicGiftState; vaultId: string; amountMicro: string; message: string; senderName: string; claimedByYou?: boolean };

/** Confirmed gifts and ambiguous receipts keep their cancellation refund out of treasury self-refills. */
export function shouldReleaseGiftFunding(input: { hasSignature: boolean; updatedAt: string; transactionFound: boolean; transactionFailed: boolean; blockhashValid: boolean; currentHeight: number; lastValidBlockHeight: number; now: number }): boolean {
  if (!input.hasSignature) return input.now - Date.parse(input.updatedAt) >= 10 * 60_000;
  if (input.transactionFailed) return true;
  if (input.transactionFound) return false;
  return input.currentHeight > input.lastValidBlockHeight && !input.blockhashValid;
}

/** Every status a gift row can hold; the database CHECK accepts exactly these. */
export const VAULT_GIFT_STATUSES = ["awaiting_funding", "funding", "pending", "claiming", "cancelling", "claimed", "cancelled", "review"] as const satisfies readonly VaultGiftStatus[];
/** Statuses that hold no refund owed to the sender: nothing funded yet, already delivered, or already refunded. Everything else must stay reserved by the database function. */
export const GIFT_STATUSES_WITHOUT_REFUND = ["awaiting_funding", "claimed", "cancelled"] as const satisfies readonly VaultGiftStatus[];

export type VaultGiftQuote = {
  vaultId: string;
  amountMicro: string;
  reserveLamports: string;
  rentLamports: string;
  reserveMarketMicro: string;
  reserveChargeMicro: string;
  activationFeeMicro: string;
  totalMicro: string;
};

export type VaultGiftDto = {
  id: string;
  vaultId: string;
  amountMicro: string;
  reserveLamports: string;
  reserveChargeMicro: string;
  totalMicro: string;
  custodyWallet: string;
  status: VaultGiftStatus;
  message: string;
  recipientEmail: string | null;
  fundingSignature: string | null;
  cancelSignature: string | null;
  createdAt: string;
  fundedAt: string | null;
  cancelledAt: string | null;
};

export type VaultGiftReceipt =
  | { state: "pending" | "expired" | "failed" | "review" }
  | { state: "confirmed"; gift: VaultGiftDto };
