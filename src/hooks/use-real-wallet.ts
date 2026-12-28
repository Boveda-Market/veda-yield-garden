import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getRealWallet } from "@/lib/solana.functions";
import { readCache, writeCache } from "@/lib/cached-query";
import { holdsTrump, markTrumpTouched } from "@/lib/weekly-ad";
import type { RealWalletResult } from "@/lib/solana-data";
import { decimalToUnits } from "@/lib/onboarding";

/** Both cash and positions come from the same verified read, never a second full scan. */
export function walletBalances(result: RealWalletResult | undefined) {
  return result?.success ? { sol: decimalToUnits(result.data.sol, 9) ?? 0n, usdc: decimalToUnits(result.data.usdc, 6) ?? 0n } : undefined;
}

/** Keeps the last complete read when a newer one failed or came back with incomplete positions. */
export function pickWalletRead(next: RealWalletResult, prev: RealWalletResult | undefined): RealWalletResult {
  const complete = (r: RealWalletResult | undefined) => Boolean(r?.success && r.data.positionsComplete);
  return complete(next) || !complete(prev) ? next : prev!;
}

/** Wait before the next read after the provider refused by request limit: repeating sooner is refused again and keeps the limit on. */
export const BUSY_RETRY_MS = 45_000;
/** Next automatic read: normal polling after a good read, a quick retry after a passing failure, a long pause while the provider is limiting. */
export function walletRefetchInterval(data: RealWalletResult | undefined, pollInterval: number | false): number | false {
  if (data?.success) return pollInterval;
  return data?.busy ? BUSY_RETRY_MS : 5_000;
}

/**
 * The one shared on-chain wallet read (balances + vault positions). Every screen using the
 * ["real-solana", wallet] cache must go through here so a transient failure never replaces
 * good positions with an empty list (totals would jump, e.g. $4 → $0.04).
 */
export function useRealWallet(wallet: string | null | undefined, pollInterval: number | false = false) {
  const read = useServerFn(getRealWallet);
  const queryClient = useQueryClient();
  const key = ["real-solana", wallet] as const;
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const next = await read({ data: { wallet: wallet as string } });
      const picked = pickWalletRead(next, queryClient.getQueryData<RealWalletResult>(key) ?? readCache<RealWalletResult>(`vaults:${wallet}`) ?? undefined);
      if (picked.success && holdsTrump(picked.data.positions)) markTrumpTouched();
      if (picked.success && picked.data.positionsComplete) writeCache(`vaults:${wallet}`, picked);
      return picked;
    },
    placeholderData: (prev) => prev ?? readCache<RealWalletResult>(`vaults:${wallet}`) ?? undefined,
    enabled: Boolean(wallet),
    // Shared by Billetera, Mi Portafolio and Bóvedas: moving between them reuses one read; operations invalidate it themselves.
    staleTime: 120_000,
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (n) => Math.min(1000 * 2 ** n, 4000),
    // Until a successful read arrives (e.g. right after sign-in), keep trying every few seconds instead of waiting for a manual refresh.
    refetchInterval: (q) => walletRefetchInterval(q.state.data, pollInterval),
  });
}
