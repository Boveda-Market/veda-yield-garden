import { useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BovedaSessionContext } from "./use-boveda-session";
import { getCloseNotices, updateCloseNotices } from "@/lib/predict-close-notices.functions";
export function useCloseNotices() {
  const session = useContext(BovedaSessionContext);
  const wallet = session?.authenticated ? session.walletAddress : null;
  const client = useQueryClient();
  const get = useServerFn(getCloseNotices);
  const update = useServerFn(updateCloseNotices);
  const key = ["predict-close-notices", wallet, session?.security?.email];
  const q = useQuery({ queryKey: key, enabled: !!wallet, queryFn: () => get({ data: { wallet: wallet! } }), staleTime: 30_000, retry: 2 });
  const m = useMutation({ mutationFn: update, onSuccess: () => client.invalidateQueries({ queryKey: ["predict-close-notices"] }) });
  const notices = wallet ? q.data ?? [] : [];
  return { notices, unread: notices.some((n) => !n.seen), markSeen: () => { const ids = notices.filter((n) => !n.seen).map((n) => n.signature); if (ids.length) m.mutate({ data: { signatures: ids, dismiss: false } }); }, dismiss: (signature: string) => m.mutate({ data: { signatures: [signature], dismiss: true } }) };
}
