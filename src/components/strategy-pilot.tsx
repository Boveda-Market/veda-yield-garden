import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { strategyAutopilotStatus } from "@/lib/strategy.functions";
import { strategyPilotState } from "@/lib/strategies";
import { useT } from "@/lib/i18n";

export function StrategyPilot() {
  const t = useT();
  const session = useBovedaSession();
  const read = useServerFn(strategyAutopilotStatus);
  const wallet = session.walletAddress;
  const q = useQuery({ queryKey: ["strategy-pilot", wallet], enabled: !!wallet && !!session.autopilot, queryFn: () => read({ data: { wallet: wallet ?? "" } }), staleTime: 20_000, refetchInterval: 30_000, retry: 1 });
  const state = strategyPilotState({ available: !!session.autopilot && (q.data?.available ?? true), verified: !!q.data && !q.isError, enabled: q.data?.enabled ?? false, serviceOn: q.data?.serviceOn ?? null });
  const label = { active: "Piloto automático activado", paused: "Piloto automático en pausa", checking: "Comprobando piloto automático", preparing: "Piloto automático pendiente", unavailable: "Piloto automático no disponible" }[state];
  return <p data-sofia="pilot" role="status" className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${state === "active" ? "animate-pulse bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" : "bg-muted-foreground/40"}`} />{t(label)}</p>;
}
