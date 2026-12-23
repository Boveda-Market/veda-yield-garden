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
