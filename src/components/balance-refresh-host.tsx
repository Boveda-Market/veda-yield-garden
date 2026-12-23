import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { balanceRefresh } from "@/lib/balance-refresh";
import { useHostedSession } from "@/lib/session-host";
import { useT } from "@/lib/i18n";

export function BalanceRefreshHost() {
  const session = useHostedSession();
  const coordinator = balanceRefresh(useQueryClient());
  const wallet = session?.authenticated ? session.walletAddress : null;
  useEffect(() => { coordinator.setWallet(wallet); return () => coordinator.setWallet(null); }, [coordinator, wallet]);
  const pending = useSyncExternalStore(coordinator.subscribe, coordinator.snapshot, () => false);
  const delayed = useSyncExternalStore(coordinator.subscribe, coordinator.delayedSnapshot, () => false);
  return <><BalanceRefreshVeil pending={pending && !!wallet} />{delayed && wallet && <BalanceSyncNotice />}</>;
}

export function BalanceSyncNotice() {
  const t = useT();
  return <div role="status" aria-live="polite" data-testid="balance-sync-notice" className="fixed inset-x-4 top-20 z-40 mx-auto max-w-sm rounded-2xl border border-border bg-card px-4 py-3 text-center text-sm text-foreground shadow-sm">{t("La red sigue actualizando tus balances. Seguimos comprobando sin repetir tu operación.")}</div>;
}

export function BalanceRefreshVeil({ pending }: { pending: boolean }) {
  const t = useT();
  if (!pending) return null;
  return <div data-testid="balance-refresh-veil" className="fixed inset-0 z-[100] flex items-center justify-center bg-background/85 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
    <div role="status" aria-live="polite" className="flex w-[min(20rem,calc(100%-3rem))] flex-col items-center gap-3 rounded-3xl border border-border/60 bg-card/95 px-6 py-6 text-center shadow-sm">
      <LoaderCircle aria-hidden="true" size={32} className="animate-spin text-primary motion-reduce:animate-none" />
      <p className="text-sm font-medium text-foreground">{t("Sincronizando balances con la red…")}</p>
      <div aria-hidden="true" className="wait-bar relative h-1.5 w-full overflow-hidden rounded-full bg-primary/15" />
    </div>
  </div>;
}