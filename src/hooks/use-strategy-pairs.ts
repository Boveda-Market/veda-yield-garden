import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getStrategyPairs } from "@/lib/strategy.functions";
import { livePairs } from "@/lib/strategy-pairs";
import type { ChainPosition } from "@/lib/solana-data";
import { useBovedaSession } from "@/hooks/use-boveda-session";

export function useStrategyPairs(wallet: string | null, positions: readonly ChainPosition[]) {
  const read = useServerFn(getStrategyPairs);
  const session = useBovedaSession();
  const q = useQuery({ queryKey: ["strategy-pairs", wallet], enabled: !!wallet && session.authenticated, queryFn: () => read({ data: { wallet: wallet ?? "" } }), staleTime: 60_000, retry: 1 });
  return livePairs(q.data ?? [], positions);
}

/** True once this wallet has ever completed the strategy (rows stay after closing), so the big intro card is only for first-timers. */
export function useStrategyEver(wallet: string | null) {
  const read = useServerFn(getStrategyPairs);
  const session = useBovedaSession();
  const q = useQuery({ queryKey: ["strategy-pairs", wallet], enabled: !!wallet && session.authenticated, queryFn: () => read({ data: { wallet: wallet ?? "" } }), staleTime: 60_000, retry: 1 });
  return (q.data?.length ?? 0) > 0;
}
