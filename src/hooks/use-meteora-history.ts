import { useEffect, useMemo } from "react";
import { useInfiniteQuery, useQueries } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMeteoraHistory } from "@/lib/meteora-history.functions";
import { harvestedUsdValue, MAX_HISTORY_PAGES, meteoraMetrics } from "@/lib/meteora-history";
import { fetchPoolStats, meteoraPoolPriceOptions, vaultTokenPrice } from "@/lib/pool-stats";

/** Shared, cached vault history + harvested PNL. Summary and history list reuse one query. */
/** `full` keeps loading older pages (bounded by maxPages) so «Desde que depositaste» can check complete coverage. */
export function useMeteoraHistory(wallet: string | null, full = false) {
  const read = useServerFn(getMeteoraHistory);
  const query = useInfiniteQuery({ queryKey: ["meteora-history", wallet], initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => { if (!wallet) throw new Error("wallet"); const result = await read({ data: { wallet, before: pageParam } }); if (!result.success) throw new Error(result.error); return result.page; },
    getNextPageParam: (last) => last.missing === 0 ? last.next ?? undefined : undefined,
    enabled: Boolean(wallet), staleTime: 5 * 60_000, retry: false, maxPages: MAX_HISTORY_PAGES });
  // The history can hold hundreds of movements: rebuild these lists only when new pages arrive, not on every screen update.
  const pages = useMemo(() => query.data?.pages ?? [], [query.data]);
  const records = useMemo(() => [...new Map(pages.flatMap((page) => page.records).map((row) => [row.id, row])).values()].sort((a, b) => b.slot - a.slot), [pages]);
  const metrics = useMemo(() => meteoraMetrics(records), [records]);
  const priced = metrics.totals;
  const priceQueries = useQueries({ queries: priced.map((p) => ({ queryKey: ["dexscreener-pool-stats", p.pool], queryFn: ({ signal }: { signal: AbortSignal }) => fetchPoolStats(p.pool, signal), staleTime: 60_000, retry: 1 })) });
  const listedPrices = priced.map((p, i) => vaultTokenPrice(priceQueries[i]?.data, p.id));
  // Official Meteora pool price first (the vaults live there); DexScreener only as backup.
  const official = useQueries({ queries: priced.map((p) => meteoraPoolPriceOptions(p.id)) });
  const prices = Object.fromEntries(priced.map((p, i) => [p.id, official[i]?.data ?? listedPrices[i] ?? null]));
  /** Today's price per pool address (for valuing harvested vault tokens). */
  const poolPrices: Record<string, number | null> = Object.fromEntries(priced.map((p, i) => [p.pool, prices[p.id] ?? null]));
  const ready = pages.length > 0;
  const pnl = ready ? harvestedUsdValue(metrics.totals, prices) : null;
  const missing = pages.reduce((sum, page) => sum + page.missing, 0);
  const scanned = pages.reduce((sum, page) => sum + page.scanned, 0);
  const flows = useMemo(() => pages.flatMap((page) => page.flows ?? []), [pages]);
  const { hasNextPage, isFetching, fetchNextPage } = query;
  useEffect(() => { if (full && hasNextPage && !isFetching && pages.length < MAX_HISTORY_PAGES) void fetchNextPage(); }, [full, hasNextPage, isFetching, pages.length, fetchNextPage]);
  /** Every wallet transaction was read and decoded, so per-transaction dollar flows form a complete basis. */
  const complete = ready && !hasNextPage && missing === 0 && pages.every((page) => Array.isArray(page.flows));
  return { query, pages, records, metrics, pnl, poolPrices, ready, missing, scanned, flows, complete };
}
