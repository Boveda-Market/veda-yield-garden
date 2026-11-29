import type { ChainPosition } from "@/lib/solana-data";

export type StrategyPair = { btc: string; trump: string };

/** A pair counts only when both positions are live in the wallet in the right vaults; each position belongs to at most one pair. */
export function livePairs(pairs: readonly StrategyPair[], positions: readonly ChainPosition[]) {
  const used = new Set<string>();
  const out: { btc: ChainPosition; trump: ChainPosition }[] = [];
  for (const pair of pairs) {
    const btc = positions.find((p) => p.address === pair.btc && p.vaultId === "btc");
    const trump = positions.find((p) => p.address === pair.trump && p.vaultId === "trump");
    if (!btc || !trump || used.has(btc.address) || used.has(trump.address)) continue;
    used.add(btc.address); used.add(trump.address);
    out.push({ btc, trump });
  }
  return out;
}

export const pairedAddresses = (pairs: readonly { btc: ChainPosition; trump: ChainPosition }[]) => new Set(pairs.flatMap((p) => [p.btc.address, p.trump.address]));
