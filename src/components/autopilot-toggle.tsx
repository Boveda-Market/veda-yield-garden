import { useEffect, useRef } from "react";
import { useRealWallet } from "@/hooks/use-real-wallet";
import { isDlmmVault } from "@/lib/solana-data";
import { shouldAutoEnableAutopilot } from "@/lib/autopilot";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";
import { autopilotStatus, enableAutopilot } from "@/lib/autopilot.functions";

/** Shared cached Autopilot state for the signed-in wallet (only for the protected Bóveda Market wallet). */
export function useAutopilot() {
  const session = useBovedaSession();
  const wallet = session.walletAddress ?? "";
  const read = useServerFn(autopilotStatus);
  const available = !!session.autopilot && !!wallet;
  const query = useQuery({ queryKey: ["autopilot", wallet], queryFn: () => read({ data: { wallet } }), enabled: available, staleTime: 60_000, refetchInterval: 60_000, retry: 1 });
  return { available, wallet, status: query.isError ? null : query.data ?? null, pending: available && query.isPending && !query.isError, session };
}

/**
 * Range vaults run on Autopilot by default: once a signed-in Bóveda Market wallet holds a range position and never recorded a
 * choice, attach the rebalance-only permission and enable it (one try per session). Telegram and the bell then inform.
 */
export function AutopilotDefault() {
  const t = useT();
  const queryClient = useQueryClient();
  const { available, wallet, status, session } = useAutopilot();
  const enable = useServerFn(enableAutopilot);
  const real = useRealWallet(available ? wallet : null);
  const hasRange = (real.data?.success ? real.data.data.positions : []).some((p) => isDlmmVault(p.vaultId) && !p.locked);
  const tried = useRef(false);
  useEffect(() => {
    if (tried.current || !available || !status || !shouldAutoEnableAutopilot({ hasRangePosition: hasRange, enabled: status.enabled, enrolled: status.enrolled })) return;
    const key = `boveda:autopilot-default:${wallet}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { return; }
    tried.current = true;
    void (async () => {
      try {
        const permission = session.autopilot;
        if (!permission) return;
        try { await permission.grant(); } catch (e) { if (!/already|exist/i.test(e instanceof Error ? e.message : "")) return; }
        queryClient.setQueryData(["autopilot", wallet], await enable({ data: { wallet, auto: true } }));
      } catch { /* the manual switch and range alerts remain available */ }
    })();
  }, [available, status, hasRange, wallet, session, enable, queryClient, t]);
  return null;
}
