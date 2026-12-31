import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Radar, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { customPositions, setCustomPositionPause } from "@/lib/custom-positions.functions";
import { isCustomAutopilotWallet, type CustomBlock, type CustomPosition } from "@/lib/custom-positions";

const BLOCKED: Record<CustomBlock, [string, string]> = {
  quote: ["Solo se mantienen pares contra dólares (USDC) o SOL.", "Only pairs against dollars (USDC) or SOL are maintained."],
  token: ["La moneda de este par puede congelarse, emitirse sin límite o tiene reglas de transferencia; no se mantiene.", "This pair's coin can be frozen, minted without limit or has transfer rules; it is not maintained."],
  rewards: ["Este pool reparte recompensas adicionales que el piloto todavía no cobra; no se mantiene.", "This pool pays extra rewards Autopilot does not collect yet; it is not maintained."],
  status: ["Este pool está pausado por su creador; no se mantiene.", "This pool is paused by its creator; it is not maintained."],
  locked: ["Esta posición está bloqueada; no se mantiene.", "This position is locked; it is not maintained."],
  pro: ["Posición de DLMM Pro: el mantenimiento automático todavía no está disponible.", "DLMM Pro position: automatic maintenance is not available yet."],
};

/** Owner's test bench (allowlisted wallet only): positions opened directly on Meteora that Autopilot keeps centred. */
export function CustomPositions({ wallet }: { wallet: string }) {
  const { lang } = useI18n();
  const en = lang === "en";
  const [open, setOpen] = useState(false);
  const read = useServerFn(customPositions);
  const pause = useServerFn(setCustomPositionPause);
  const queryClient = useQueryClient();
  const key = ["custom-positions", wallet];
  const allowed = isCustomAutopilotWallet(wallet);
  const query = useQuery({ queryKey: key, queryFn: () => read({ data: { wallet } }), enabled: allowed && open, staleTime: 120_000, retry: false });
  const toggle = useMutation({
    mutationFn: (v: { position: string; paused: boolean }) => pause({ data: { wallet, ...v } }),
    onSuccess: (list: CustomPosition[]) => queryClient.setQueryData(key, list),
  });
  if (!allowed) return null;
  const list = query.data ?? [];
  return <div className="space-y-3 rounded-lg border border-border bg-background p-4">
    <div className="flex items-start gap-3">
      <Radar size={22} className="shrink-0 text-primary" />
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold">{en ? "Positions you opened on Meteora" : "Posiciones que abriste en Meteora"}</h3>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">{en ? "Autopilot finds the DLMM positions in this wallet paired with USDC or SOL and recenters them when they leave their range. It uses only what the position holds and charges no fee." : "El piloto automático detecta las posiciones DLMM de esta billetera emparejadas con USDC o SOL y las recentra cuando salen de su rango. Usa solo lo que tiene la posición y no cobra comisión."}</p>
      </div>
    </div>
    {!open ? <Button variant="outline" className="min-h-11 w-full" onClick={() => setOpen(true)}>{en ? "Find my positions" : "Buscar mis posiciones"}</Button> : query.isPending ? <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 size={16} className="animate-spin motion-reduce:animate-none" />{en ? "Reading your wallet…" : "Leyendo tu billetera…"}</p> : query.isError ? <p role="alert" className="text-sm text-destructive">{en ? "Your positions could not be read. Try again." : "No se pudieron leer tus posiciones. Inténtalo de nuevo."}</p> : list.length === 0 ? <p className="text-sm text-muted-foreground">{en ? "No positions found outside the vault catalog. Open one on Meteora and it will show up here." : "No hay posiciones fuera del catálogo de bóvedas. Abre una en Meteora y aparecerá aquí."}</p> : <ul className="space-y-2">
      {list.map((p) => {
        const blocked = p.blocked ? BLOCKED[p.blocked] : null;
        const on = !blocked && !p.paused;
        return <li key={p.position} className="rounded-lg border border-border p-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{p.pair}</p>
              <p className="truncate text-xs text-muted-foreground">{p.position.slice(0, 4)}…{p.position.slice(-4)} · {p.outOfRange ? (en ? "Out of range" : "Fuera de rango") : (en ? "In range" : "En rango")}</p>
            </div>
            <Switch checked={on} disabled={!!blocked || toggle.isPending} aria-label={en ? `Autopilot for ${p.pair}` : `Piloto automático para ${p.pair}`} onCheckedChange={(checked) => toggle.mutate({ position: p.position, paused: !checked })} />
          </div>
          <p className="mt-2 text-xs leading-4 text-muted-foreground">{blocked ? (en ? blocked[1] : blocked[0]) : on ? (en ? "Autopilot keeps it centred." : "El piloto automático la mantiene centrada.") : (en ? "Paused: Autopilot will not touch it." : "En pausa: el piloto automático no la toca.")}</p>
        </li>;
      })}
    </ul>}
    {open && !query.isPending && <Button variant="ghost" className="min-h-11 w-full" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw size={16} className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />{en ? "Refresh" : "Actualizar"}</Button>}
    {toggle.isError && <p role="alert" className="text-sm text-destructive">{en ? "The change could not be saved. Try again." : "No se pudo guardar el cambio. Inténtalo de nuevo."}</p>}
  </div>;
}
