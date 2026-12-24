import { useQuery } from "@tanstack/react-query";
import { STABLE_SYMBOLS, SWAP_TOKENS } from "@/lib/wallet-actions";
import { useServerFn } from "@tanstack/react-start";
import { getWalletTokenBalances } from "@/lib/wallet-chain.functions";
import { walletExtrasUsd } from "@/lib/wallet-holdings";

const SOL_MINT = "So11111111111111111111111111111111111111112";
/** Held coins besides USDC (counted as cash) and SOL (the network reserve). */
export const EXTRA_TOKENS = SWAP_TOKENS.filter((x) => x.symbol !== "SOL" && x.symbol !== "USDC");

/** Shared market prices for wallet coins plus SOL (stable dollars fixed at 1). */
export function useWalletPrices() {
  return useQuery({ queryKey: ["wallet-prices"], staleTime: 60_000, queryFn: async () => {
    const out: Record<string, number> = Object.fromEntries(STABLE_SYMBOLS.map((s) => [s, 1]));
    const targets = [...SWAP_TOKENS.filter((x) => !STABLE_SYMBOLS.includes(x.symbol)), { symbol: "SOL", mint: SOL_MINT }];
    await Promise.all(targets.map(async (x) => {
      try {
        const r = await fetch(`https://api.dexscreener.com/tokens/v1/solana/${x.mint}`);
        const j = await r.json() as { priceUsd?: string; liquidity?: { usd?: number } }[];
        const best = Array.isArray(j) ? [...j].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0] : undefined;
        const p = Number(best?.priceUsd); if (Number.isFinite(p) && p > 0) out[x.symbol] = p;
      } catch { /* price unavailable */ }
    }));
    return out;
  } });
}

export function useWalletTokens(address: string | null | undefined) {
  const read = useServerFn(getWalletTokenBalances);
  return useQuery({ queryKey: ["my-wallet-tokens", address], enabled: !!address && EXTRA_TOKENS.length > 0, staleTime: 30_000, refetchOnWindowFocus: false, queryFn: async () => {
    const result = await read({ data: { wallet: address! } });
    if (!result.success) throw new Error(result.error);
    return Object.fromEntries(EXTRA_TOKENS.map((token) => [token.symbol, BigInt(result.amounts[token.mint] ?? "0")])) as Record<string, bigint | undefined>;
  } });
}

/** Dollar value of the network reserve and every other held coin (same cache as Billetera). */
export function useWalletExtrasUsd(address: string | null | undefined, solLamports: bigint | undefined) {
  const prices = useWalletPrices();
  const tokens = useWalletTokens(address);
  return { ...walletExtrasUsd(solLamports, EXTRA_TOKENS.map((x) => ({ symbol: x.symbol, decimals: x.decimals, raw: tokens.data?.[x.symbol] })), prices.data ?? {}), pending: prices.isPending || tokens.isPending };
}
