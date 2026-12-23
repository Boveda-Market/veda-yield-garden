import { GAS_DEPOSIT_TARGET_LAMPORTS } from "@/lib/gas-refill";

/** Mi Billetera: a signed-in account with $0 in dollars and no vaults sees the explore-first layout. */
export function isExploringAccount(usdcMicro: bigint | undefined, vaultCount: number, vaultsLoading: boolean): boolean {
  return usdcMicro === 0n && vaultCount === 0 && !vaultsLoading;
}

/** Network reserve above this (0.01 SOL, in lamports) means the person brought their own coins. */
export const OWN_SOL_LAMPORTS = 10_000_000n;

/** Mi Portafolio and Bóvedas: nothing to chart yet (no dollars, no vaults, at most a leftover reserve), so the welcome replaces the empty $0 chart.
 *  Shares Billetera's reserve tolerance so a leftover of cents never makes one screen say "new" and the next say "experienced". */
export function isEmptyPortfolio(usdc: string, sol: string, positionCount: number): boolean {
  const u = Number(usdc), s = Number(sol);
  return positionCount === 0 && Number.isFinite(u) && Number.isFinite(s) && u === 0 && s >= 0 && s <= Number(OWN_SOL_LAMPORTS) / 1e9;
}

/** Wallet funded from outside (own SOL above the reserve, or other coins): skip the new-user guides. */
export function hasOwnFunds(solLamports: bigint | undefined, otherTokens: Record<string, bigint | undefined> = {}): boolean {
  if (solLamports != null && solLamports > OWN_SOL_LAMPORTS) return true;
  return Object.entries(otherTokens).some(([k, v]) => k !== "USDC" && k !== "SOL" && v != null && v > 0n);
}

export type WalletStage = "explorer" | "returning" | "regular";

export interface WalletStageInput {
  usdcMicro: bigint | undefined;
  solLamports: bigint | undefined;
  vaultCount: number;
  vaultsLoading?: boolean;
  predictionCount?: number;
  otherTokens?: Record<string, bigint | undefined> | undefined;
}

/** Shared 3-state wallet classification across Billetera, Portafolio, Bóvedas, deposit cards and Sofía.
 *  - explorer: $0 USDC, no vaults/predictions/other coins, and at most leftover SOL (<= 0.01 SOL) — includes returning $0 accounts.
 *  - returning: >$0 USDC, no vaults/predictions/other coins, and SOL below the deposit reserve target (< 0.02 SOL).
 *  - regular: open vault/prediction, other coins, full reserve, or still loading (never flashes welcome on active accounts). */
export function walletStage({ usdcMicro, solLamports, vaultCount, vaultsLoading = false, predictionCount = 0, otherTokens = {} }: WalletStageInput): WalletStage {
  if (vaultsLoading || usdcMicro === undefined || solLamports === undefined) return "regular";
  if (vaultCount > 0 || predictionCount > 0) return "regular";
  if (Object.entries(otherTokens).some(([k, v]) => k !== "USDC" && k !== "SOL" && v != null && v > 0n)) return "regular";
  if (usdcMicro === 0n) return solLamports <= OWN_SOL_LAMPORTS ? "explorer" : "regular";
  return solLamports < GAS_DEPOSIT_TARGET_LAMPORTS ? "returning" : "regular";
}
