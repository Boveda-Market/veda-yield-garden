import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPaperAuto, resetPaperAuto, setPaperAuto, setPaperBudget } from "@/lib/predict-paper.functions";

/** Automatic «Prueba sin dinero» for the operator's test account: its switch, accumulated result and latest plays. */
export function usePaperAuto(wallet: string | null) {
  const client = useQueryClient();
  const get = useServerFn(getPaperAuto), set = useServerFn(setPaperAuto), reset = useServerFn(resetPaperAuto), budget = useServerFn(setPaperBudget);
  const key = ["predict-paper-auto", wallet];
  const q = useQuery({ queryKey: key, enabled: !!wallet, queryFn: () => get({ data: { wallet: wallet! } }), staleTime: 10_000, retry: 1, refetchInterval: (query) => query.state.data?.enabled || query.state.data?.plays.some((p) => p.state === "open") ? 20_000 : false });
  const done = () => client.invalidateQueries({ queryKey: key });
  const toggle = useMutation({ mutationFn: (enabled: boolean) => set({ data: { wallet: wallet!, enabled } }), onSuccess: done });
  const clear = useMutation({ mutationFn: () => reset({ data: { wallet: wallet! } }), onSuccess: done });
  const fund = useMutation({ mutationFn: (budgetUsd: number) => budget({ data: { wallet: wallet!, budgetUsd } }), onSuccess: done });
  return { state: q.data ?? null, failed: q.isError || toggle.isError || clear.isError || fund.isError, busy: toggle.isPending, funding: fund.isPending, setBudget: (budgetUsd: number) => { if (wallet) fund.mutate(budgetUsd); }, setEnabled: (enabled: boolean) => { if (wallet) toggle.mutate(enabled); }, reset: () => { if (wallet) clear.mutate(); } };
}
