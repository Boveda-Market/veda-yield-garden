import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { SOL_RESERVE_LAMPORTS } from "@/lib/wallet-actions";

/** Below this network balance the wallet is warned and offered a one-tap refill (≈ a handful of operations left). */
export const GAS_LOW_LAMPORTS = 3_000_000n;
/** Refills top the wallet up to the app's standard network reserve. */
export const GAS_TARGET_LAMPORTS = SOL_RESERVE_LAMPORTS;
/** Treasury margin on every reserve delivery (owner decision Dec 23 2026, replaces the fixed activation fee): 10% of the market value plus a flat 0.25 USDC, so it earns each time a wallet needs SOL and small refills still cover its network cost. */
export const GAS_MARGIN_BPS = 1_000n;
export const GAS_FLAT_MICRO = 250_000n;

export function gasIsLow(sol: bigint) { return sol < GAS_LOW_LAMPORTS; }
/** Target for "vault": a range-based vault position locks a refundable guarantee, so the reserve is topped up to cover it plus normal operations. */
export const GAS_VAULT_TARGET_LAMPORTS = 65_000_000n;
/** Target for "deposit": regular vaults open refundable position accounts that need 0.015 SOL, plus headroom for fees. */
export const GAS_DEPOSIT_TARGET_LAMPORTS = 20_000_000n;
export type RefillTarget = "standard" | "vault" | "deposit";
export function refillLamports(sol: bigint, target: RefillTarget = "standard") {
  if (target === "vault") return sol < GAS_VAULT_TARGET_LAMPORTS ? GAS_VAULT_TARGET_LAMPORTS - sol : 0n;
  if (target === "deposit") return sol < GAS_DEPOSIT_TARGET_LAMPORTS ? GAS_DEPOSIT_TARGET_LAMPORTS - sol : 0n;
  return sol < GAS_LOW_LAMPORTS ? GAS_TARGET_LAMPORTS - sol : 0n;
}
/** Plays use the 0.01 SOL operating floor, never new-vault rent; refill only the shortfall. */
export function playRefillLamports(sol: bigint) {
  return sol < SOL_RESERVE_LAMPORTS ? SOL_RESERVE_LAMPORTS - sol : 0n;
}
/** An existing range position needs only the 0.01 SOL operating floor, not new-position rent. */
export function vaultRefillLamports(sol: bigint, hasOpenPosition: boolean) {
  if (!hasOpenPosition) return refillLamports(sol, "vault");
  return sol < SOL_RESERVE_LAMPORTS ? SOL_RESERVE_LAMPORTS - sol : 0n;
}
/** USDC (micro) charged for the refill, given the market value (micro) of the SOL delivered. */
export function refillCharge(marketMicro: bigint) {
  return marketMicro + (marketMicro * GAS_MARGIN_BPS + 9_999n) / 10_000n + GAS_FLAT_MICRO;
}

/** The treasury only sponsors a refill when it keeps its own low-reserve floor afterwards (it also pays the network fee). */
/**
 * Message for a refill that could not be prepared. Only the failed exchange simulation points at the person's dollars;
 * quotes, reads and network hiccups stay neutral so the app retries them instead of claiming funds are short.
 */
export function refillFailureMessage(error: unknown): string {
  return error instanceof Error && error.message === "simulation failed"
    ? "No se pudo preparar la recarga. Revisa que tengas suficientes dólares disponibles e inténtalo de nuevo."
    : "No se pudo preparar la recarga. Inténtalo de nuevo.";
}

export function treasuryCanRefill(treasuryLamports: bigint, lamports: bigint, floor: bigint) {
  return treasuryLamports >= lamports + floor;
}

/** First-time activation has no fixed fee: the wallet receives the vault-ready reserve at the same refillCharge as any other refill. */
/** Suggested starting balance: covers the activation and leaves room for a first vault deposit. */
export const ACTIVATION_SUGGESTED_USD = 20;
/** "new": first vault ever; "reopen": the account already had a vault. Both pay the same reserve price; the kind only chooses which card and copy the person sees. */
export type ActivationKind = "new" | "reopen";
/** Decides the activation from verified facts: a vault open now and the pools this wallet deposited into before. */
export function activationKind(hasOpenVault: boolean, pastPools: readonly string[], pool?: string): ActivationKind {
  if (pool && pastPools.includes(pool)) return "reopen";
  return hasOpenVault || pastPools.length > 0 ? "reopen" : "new";
}
/** Pools this wallet has used, from decoded vault history: any deposit, harvest, withdraw or close proves the vault was opened before (history may hold only harvests when older deposits fell outside it). */
export function usedPools(records: readonly { kind?: string; pool?: string }[]): string[] {
  return [...new Set(records.filter((x) => typeof x.pool === "string" && ["deposit", "harvest", "withdraw", "close"].includes(x.kind ?? "")).map((x) => x.pool!))];
}
/** Kept for callers: plays, reserve refills and moves follow the same rule as any opening. */
export function activationKindFor(hasOpenVault: boolean, pastPools: readonly string[], pool?: string, _migrate = false): ActivationKind {
  return activationKind(hasOpenVault, pastPools, pool);
}
/** Kept for callers and stored receipts: no opening carries a fixed activation fee any more. */
export function activationFee(_kind: ActivationKind) { return 0n; }
/** Dollars still missing to reach the suggested starting balance (0 when enough). */
export function activationShortfallMicro(usdcMicro: bigint, needMicro: bigint = BigInt(ACTIVATION_SUGGESTED_USD) * 1_000_000n) {
  const need = needMicro;
  return usdcMicro >= need ? 0n : need - usdcMicro;
}

export const gasRefillInput = z.object({ wallet: solanaAddressSchema, target: z.enum(["standard", "vault", "deposit"]).optional(), activation: z.boolean().optional(), vault: z.string().regex(/^[a-z0-9]{2,12}$/).optional(), migrate: z.boolean().optional(), quoteOnly: z.boolean().optional(), play: z.boolean().optional(), strategy: z.literal("btc-trump").optional() }).refine((r) => !r.strategy || (r.activation === true && !r.vault && !r.play && !r.migrate), { message: "Invalid strategy activation" });

/** A Doble o Nada entry only needs the regular operations reserve; above it the account is already active for plays and no activation is quoted. */
export function playNeedsActivation(sol: bigint) { return sol < SOL_RESERVE_LAMPORTS; }

/** Dollars a Doble o Nada entry needs when the account still has to be activated: the bet plus room for the operations reserve (~$10). */
export const ACTIVATION_PLAY_MICRO = 10_000_000n;
export function playActivationNeedMicro(betMicro: bigint) { return betMicro + ACTIVATION_PLAY_MICRO; }
