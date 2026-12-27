import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { dismissAllPaperCards, dismissPaperCard, getPaperAuto, getPaperHistory, resetPaperAuto, setPaperAuto, setPaperBudget } from "@/lib/predict-paper.functions";
import type { PaperHistoryCursor } from "@/lib/predict-paper.server";

/** Automatic «Prueba sin dinero» for the operator's test account: its switch, accumulated result and latest plays. */
export function usePaperAuto(wallet: string | null, window: "5m" | "15m" | "4h" | null = null) {
  const client = useQueryClient();
  const get = useServerFn(getPaperAuto), set = useServerFn(setPaperAuto), reset = useServerFn(resetPaperAuto), budget = useServerFn(setPaperBudget);
  const key = ["predict-paper-auto", wallet];
  const historyPrefix = ["predict-paper-history", wallet];
  const historyKey = [...historyPrefix, window];
  const getHistory = useServerFn(getPaperHistory), dismiss = useServerFn(dismissPaperCard), dismissAll = useServerFn(dismissAllPaperCards);
  const q = useQuery({ queryKey: key, enabled: !!wallet, queryFn: () => get({ data: { wallet: wallet! } }), staleTime: 10_000, retry: 1, refetchInterval: (query) => query.state.data?.enabled || query.state.data?.plays.some((p) => p.state === "open") ? 20_000 : false });
  const done = () => client.invalidateQueries({ queryKey: key });
  const history = useInfiniteQuery({ queryKey: historyKey, enabled: !!wallet, initialPageParam: null as PaperHistoryCursor | null, queryFn: ({ pageParam }) => getHistory({ data: { wallet: wallet!, window, cursor: pageParam } }), getNextPageParam: (page) => page.next, staleTime: 10_000, retry: 1, refetchInterval: q.data?.enabled || q.data?.plays.some((p) => p.state === "open") ? 20_000 : false });
  const hide = useMutation({ mutationFn: (id: string) => dismiss({ data: { wallet: wallet!, id } }), onSuccess: () => client.invalidateQueries({ queryKey: historyPrefix }) });
  const hideAll = useMutation({ mutationFn: () => dismissAll({ data: { wallet: wallet! } }), onSuccess: () => client.invalidateQueries({ queryKey: historyPrefix }) });
  const toggle = useMutation({ mutationFn: (enabled: boolean) => set({ data: { wallet: wallet!, enabled } }), onSuccess: done });
  const clear = useMutation({ mutationFn: () => reset({ data: { wallet: wallet! } }), onSuccess: done });
  const fund = useMutation({ mutationFn: (budgetUsd: number) => budget({ data: { wallet: wallet!, budgetUsd } }), onSuccess: done });
  const plays = [...new Map([...(q.data?.plays ?? []), ...(history.data?.pages.flatMap((page) => page.plays) ?? [])].map((p) => [p.id, p])).values()].sort((a, b) => b.openedAt - a.openedAt);
  return { state: q.data ? { ...q.data, plays } : null, finishedCount: history.data?.pages[0]?.count ?? null, historyLoading: history.isPending, clearingCards: hideAll.isPending, clearCards: () => hideAll.mutateAsync(), failed: hideAll.isError || q.isError || history.isError || hide.isError || toggle.isError || clear.isError || fund.isError, busy: toggle.isPending, funding: fund.isPending, dismissing: hide.isPending || hideAll.isPending, dismissCard: (id: string) => { if (wallet) hide.mutate(id); }, hasMore: history.hasNextPage, loadingMore: history.isFetchingNextPage, loadMore: () => { void history.fetchNextPage(); }, setBudget: (budgetUsd: number) => { if (wallet) fund.mutate(budgetUsd); }, setEnabled: (enabled: boolean) => { if (wallet) toggle.mutate(enabled); }, reset: () => { if (wallet) clear.mutate(); } };
}
