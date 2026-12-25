/** Everything the wallet holds outside vaults, in dollars, so «Balance total» matches what the account really owns. */
export type HeldToken = { symbol: string; decimals: number; raw: bigint | undefined };

/**
 * reserve = network reserve (SOL) at market price; coins = every other held coin (stable dollars 1:1, the rest at market).
 * A coin whose price is unknown is left out instead of guessed.
 */
export function walletExtrasUsd(solLamports: bigint | undefined, tokens: readonly HeldToken[], prices: Readonly<Record<string, number>>) {
  const solPrice = prices["SOL"];
  const reserve = solLamports && solPrice ? (Number(solLamports) / 1e9) * solPrice : 0;
  const coins = tokens.reduce((sum, x) => {
    const p = prices[x.symbol];
    return x.raw && p ? sum + (Number(x.raw) / 10 ** x.decimals) * p : sum;
  }, 0);
  return { reserve, coins, total: reserve + coins };
}

/**
 * Open Doble o Nada plays at what they would pay if sold now, in dollars.
 * All or nothing: when any open play has no value yet, plays count as 0 instead of a partial guess.
 */
export function openPlaysUsd(plays: readonly { status?: string; valueMicro: string | null }[]): number {
  const open = plays.filter((p) => p.status === undefined || p.status === "open");
  if (open.some((p) => p.valueMicro === null)) return 0;
  return Number(open.reduce((sum, p) => sum + BigInt(p.valueMicro ?? "0"), 0n)) / 1e6;
}

/** «Balance total» in Billetera and Mi Portafolio: one composition, so both screens always add the same things. */
export function balanceTotalUsd(parts: { cashUsd: number; heldUsd: number; vaultsUsd: number; feesUsd: number; playsUsd: number }): number {
  return parts.cashUsd + parts.heldUsd + parts.vaultsUsd + parts.feesUsd + parts.playsUsd;
}
