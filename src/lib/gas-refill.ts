import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { SOL_RESERVE_LAMPORTS } from "@/lib/wallet-actions";

/** Below this network balance the wallet is warned and offered a one-tap refill (≈ a handful of operations left). */
export const GAS_LOW_LAMPORTS = 3_000_000n;
/** Refills top the wallet up to the app's standard network reserve. */
export const GAS_TARGET_LAMPORTS = SOL_RESERVE_LAMPORTS;
/** Cushion over the market price so price moves and the network fee the treasury pays are covered (5% + 0.01 USDC). */
export const GAS_MARGIN_BPS = 500n;
export const GAS_FLAT_MICRO = 10_000n;
/** Floor so very small refills still cover the treasury's network cost. */
export const GAS_MIN_CHARGE_MICRO = 50_000n;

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
/** USDC (micro) charged for the refill, given the market value (micro) of the SOL delivered. */
export function refillCharge(marketMicro: bigint) {
  const c = marketMicro + (marketMicro * GAS_MARGIN_BPS + 9_999n) / 10_000n + GAS_FLAT_MICRO;
  return c < GAS_MIN_CHARGE_MICRO ? GAS_MIN_CHARGE_MICRO : c;
}

/** The treasury only sponsors a refill when it keeps its own low-reserve floor afterwards (it also pays the network fee). */
export function treasuryCanRefill(treasuryLamports: bigint, lamports: bigint, floor: bigint) {
  return treasuryLamports >= lamports + floor;
}

/** First-time activation: the wallet receives the vault-ready reserve and pays its market value plus this fixed activation fee ($5), so the treasury recovers the reserve and always earns the same amount whatever the SOL price. */
export const ACTIVATION_FEE_MICRO = 5_000_000n;
/** Suggested starting balance: covers the activation and leaves room for a first vault deposit. */
export const ACTIVATION_SUGGESTED_USD = 20;
/** Wallets that already hold a vault pay this smaller fee to activate an additional vault ($2). */
export const EXTRA_VAULT_FEE_MICRO = 2_000_000n;
/** "new": first vault ever ($5 account activation); "extra": first time in this vault for an account that already had one ($2); "reopen": this vault was opened before, so no activation fee again. */
export type ActivationKind = "new" | "extra" | "reopen";
/** Decides the activation from verified facts: a vault open now and the pools this wallet deposited into before. */
export function activationKind(hasOpenVault: boolean, pastPools: readonly string[], pool?: string): ActivationKind {
  if (pool && pastPools.includes(pool)) return "reopen";
  return hasOpenVault || pastPools.length > 0 ? "extra" : "new";
}
/** Pools this wallet has used, from decoded vault history: any deposit, harvest, withdraw or close proves the vault was opened before (history may hold only harvests when older deposits fell outside it). */
export function usedPools(records: readonly { kind?: string; pool?: string }[]): string[] {
  return [...new Set(records.filter((x) => typeof x.pool === "string" && ["deposit", "harvest", "withdraw", "close"].includes(x.kind ?? "")).map((x) => x.pool!))];
}
/** Without a vault being opened (a play or a plain reserve refill), an account that already had a vault is never activated again. */
/** Moving money between vaults never pays activation either; only an account that already had a vault can be moving, so a new account still pays its first activation. */
export function activationKindFor(hasOpenVault: boolean, pastPools: readonly string[], pool?: string, migrate = false): ActivationKind {
  const kind = activationKind(hasOpenVault, pastPools, pool);
  return (!pool || migrate) && kind === "extra" ? "reopen" : kind;
}
export function activationFee(kind: ActivationKind) { return kind === "new" ? ACTIVATION_FEE_MICRO : kind === "extra" ? EXTRA_VAULT_FEE_MICRO : 0n; }
/** Reopening only refills the reserve at the regular refill price; first openings add the fixed activation fee. */
export function activationCharge(marketMicro: bigint, kind: ActivationKind = "new") { return kind === "reopen" ? refillCharge(marketMicro) : marketMicro + activationFee(kind); }
/** Dollars still missing to reach the suggested starting balance (0 when enough). */
export function activationShortfallMicro(usdcMicro: bigint, needMicro: bigint = BigInt(ACTIVATION_SUGGESTED_USD) * 1_000_000n) {
  const need = needMicro;
  return usdcMicro >= need ? 0n : need - usdcMicro;
}

export const gasRefillInput = z.object({ wallet: solanaAddressSchema, target: z.enum(["standard", "vault", "deposit"]).optional(), activation: z.boolean().optional(), vault: z.string().regex(/^[a-z0-9]{2,12}$/).optional(), migrate: z.boolean().optional(), quoteOnly: z.boolean().optional(), play: z.boolean().optional(), strategy: z.literal("btc-trump").optional() }).refine((r) => !r.strategy || (r.activation === true && !r.vault && !r.play && !r.migrate), { message: "Invalid strategy activation" });

/** A Doble o Nada entry only needs the regular operations reserve; above it the account is already active for plays and no activation is quoted. */
export function playNeedsActivation(sol: bigint) { return sol < SOL_RESERVE_LAMPORTS; }

/** Dollars a Doble o Nada entry needs when the account still has to be activated: the bet plus the activation (~$15). */
export const ACTIVATION_PLAY_MICRO = 15_000_000n;
export function playActivationNeedMicro(betMicro: bigint) { return betMicro + ACTIVATION_PLAY_MICRO; }
