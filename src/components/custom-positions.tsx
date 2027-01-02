import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Radar, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Dialog, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { protectionDisplay, stepTakeProfit } from "@/lib/custom-protection";
import { useI18n } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { disableAutopilot, enableAutopilot } from "@/lib/autopilot.functions";
import { customPositions, prepareCustomProPermission, setCustomFeeMode, setCustomPositionPause, setCustomProtection, setCustomTakeProfit } from "@/lib/custom-positions.functions";
import { CustomProtectionControl } from "./custom-protection-control";
import { isCustomAutopilotWallet, type CustomBlock, type CustomFeeMode, type CustomPosition } from "@/lib/custom-positions";

const BLOCKED: Record<CustomBlock, [string, string]> = {
  quote: ["Solo se mantienen pares contra dólares (USDC) o SOL.", "Only pairs against dollars (USDC) or SOL are maintained."],
  token: ["La moneda de este par puede congelarse, emitirse sin límite o tiene reglas de transferencia; no se mantiene.", "This pair's coin can be frozen, minted without limit or has transfer rules; it is not maintained."],
  rewards: ["Este pool reparte recompensas adicionales que el piloto todavía no cobra; no se mantiene.", "This pool pays extra rewards Autopilot does not collect yet; it is not maintained."],
  status: ["Este pool está pausado por su creador; no se mantiene.", "This pool is paused by its creator; it is not maintained."],
  locked: ["Esta posición está bloqueada; no se mantiene.", "This position is locked; it is not maintained."],
  permission: ["Falta autorizar el mantenimiento Pro para esta cuenta.", "Pro maintenance must be authorized for this account."],
  pro: ["El piloto Pro mantiene hasta 8 rangos por posición. Esta posición supera ese límite.", "Pro Autopilot maintains up to 8 ranges per position. This position exceeds that limit."],
};

/** Owner's test bench (allowlisted wallet only): positions opened directly on Meteora that Autopilot keeps centred. */
export function CustomPositions({ wallet, panel = false }: { wallet: string; panel?: boolean }) {
  const { lang } = useI18n();
  const session = useBovedaSession();
  const enable = useServerFn(enableAutopilot);
  const disable = useServerFn(disableAutopilot);
  const plan = useServerFn(prepareCustomProPermission);
  const en = lang === "en";
  const [open, setOpen] = useState(false);
  const read = useServerFn(customPositions);
  const pause = useServerFn(setCustomPositionPause);
  const feeModeFn = useServerFn(setCustomFeeMode);
  const protect = useServerFn(setCustomProtection);
  const takeProfitFn = useServerFn(setCustomTakeProfit);
  const queryClient = useQueryClient();
  const key = ["custom-positions", wallet];
  const allowed = isCustomAutopilotWallet(wallet);
  const query = useQuery({ queryKey: key, queryFn: () => read({ data: { wallet } }), enabled: allowed && open, staleTime: 120_000, retry: false });
  const toggle = useMutation({
    mutationFn: (v: { position: string; paused: boolean }) => pause({ data: { wallet, ...v } }),
    onSuccess: (list: CustomPosition[]) => queryClient.setQueryData(key, list),
  });
  const feeMode = useMutation({
    mutationFn: (v: { position: string; feeMode: CustomFeeMode }) => feeModeFn({ data: { wallet, ...v } }),
    onSuccess: (list: CustomPosition[]) => queryClient.setQueryData(key, list),
  });
  const protection = useMutation({
    mutationFn: (v: { position: string; enabled: boolean; initialAmount?: string }) => protect({ data: { wallet, ...v } }),
    onSuccess: (list: CustomPosition[]) => queryClient.setQueryData(key, list),
  });
  const takeProfit = useMutation({
    mutationFn: (v: { position: string; stepPct?: number }) => takeProfitFn({ data: { wallet, ...v } }),
    onSuccess: (list: CustomPosition[]) => queryClient.setQueryData(key, list),
  });
  const authorize = useMutation({
    mutationFn: async () => {
      if (session.walletAddress !== wallet || !session.autopilot) throw new Error("No disponible");
      const upgrade = await plan({ data: { wallet } });
      if (upgrade.replace) {
        await disable({ data: { wallet } });
        await session.autopilot.revoke();
      }
      if (!upgrade.granted) await session.autopilot.grant();
      await enable({ data: { wallet } });
      const list = await read({ data: { wallet } });
      if (list.some(p => p.program === "dlmm-pro" && p.blocked === "permission")) throw new Error("Permiso no verificado");
      return list;
    },
    onSuccess: (list: CustomPosition[]) => { queryClient.setQueryData(key, list); void queryClient.invalidateQueries({ queryKey: ["autopilot", wallet] }); },
  });
  if (!allowed) return null;
  // Hide confirmed exits without deleting their private receipts or hiding pending exits.
  const list = (query.data ?? []).filter((p) => p.protection?.status !== "closed");
  const content = <div className="min-w-0 space-y-3 rounded-lg border border-border bg-background p-3">
    <div className="flex items-start gap-3">
      <Radar size={22} className="shrink-0 text-primary" />
      <div className="min-w-0">
        <h3 className="font-display text-base font-semibold">{en ? "Positions you opened on Meteora" : "Posiciones que abriste en Meteora"}</h3>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{en ? "Your positions, fees and profit goals. Autopilot uses only position funds and charges no fee." : "Tus posiciones, comisiones y metas de ganancia. El piloto usa solo fondos de la posición y no cobra comisión."}</p>
      </div>
    </div>
    {!open ? <Button variant="outline" className="min-h-11 w-full" onClick={() => setOpen(true)}>{en ? "Find my positions" : "Buscar mis posiciones"}</Button> : query.isPending ? <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 size={16} className="animate-spin motion-reduce:animate-none" />{en ? "Reading your wallet…" : "Leyendo tu billetera…"}</p> : query.isError ? <p role="alert" className="text-sm text-destructive">{en ? "Your positions could not be read. Try again." : "No se pudieron leer tus posiciones. Inténtalo de nuevo."}</p> : list.length === 0 ? <p className="text-sm text-muted-foreground">{en ? "No positions found outside the vault catalog. Open one on Meteora and it will show up here." : "No hay posiciones fuera del catálogo de bóvedas. Abre una en Meteora y aparecerá aquí."}</p> : <ul className={panel ? "grid items-start gap-2 sm:grid-cols-2" : "space-y-2"}>
      {list.map((p) => {
        const blocked = p.blocked ? BLOCKED[p.blocked] : null;
        const stopped = !!p.protection && p.protection.status !== "watching";
        const on = !blocked && !p.paused && !stopped;
        const mode: CustomFeeMode = p.feeMode ?? "harvest";
        const step = stepTakeProfit(p.protection);
        const quote = p.quote ?? "SOL/USDC";
        return <li key={p.position} className="rounded-lg border border-border p-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{p.pair} {p.program === "dlmm-pro" && <span className="text-xs text-muted-foreground">· Pro</span>}</p>
              <p className="truncate text-xs text-muted-foreground">{p.position.slice(0, 4)}…{p.position.slice(-4)} · {p.outOfRange ? (en ? "Out of range" : "Fuera de rango") : (en ? "In range" : "En rango")}</p>
            </div>
            <Switch checked={on} disabled={!!blocked || toggle.isPending || stopped} aria-label={en ? `Autopilot for ${p.pair}` : `Piloto automático para ${p.pair}`} onCheckedChange={(checked) => toggle.mutate({ position: p.position, paused: !checked })} />
          </div>
          <p className="mt-2 text-xs leading-4 text-muted-foreground">{blocked ? (en ? blocked[1] : blocked[0]) : on ? (en ? "Autopilot keeps it centred." : "El piloto automático la mantiene centrada.") : (en ? "Paused: Autopilot will not touch it." : "En pausa: el piloto automático no la toca.")}</p>
          <Input readOnly value={p.position} aria-label={en ? `Position address for ${p.pair}` : `Dirección de la posición ${p.pair}`} onClick={e => e.currentTarget.select()} className="mt-2 h-11 min-w-0 font-mono text-xs" />
          <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="min-w-0 rounded-lg bg-muted p-2"><dt className="text-muted-foreground">{en ? "Last position value" : "Último valor de posición"}</dt><dd className="mt-1 break-words font-medium">{p.protection?.valueRaw != null ? `${protectionDisplay(p.protection.valueRaw, p.protection.quote)} ${p.protection.quote}` : "—"}</dd></div>
            <div className="min-w-0 rounded-lg bg-muted p-2"><dt className="text-muted-foreground">{en ? "Confirmed harvests" : "Cosechas confirmadas"}</dt><dd className="mt-1 break-words font-medium">{p.protection ? `${protectionDisplay(p.protection.earnedRaw, p.protection.quote)} ${p.protection.quote}` : "—"}</dd></div>
            <div className="min-w-0 rounded-lg bg-muted p-2"><dt className="text-muted-foreground">{en ? "Trailing floor" : "Piso móvil"}</dt><dd className="mt-1 break-words font-medium">{p.protection?.trailingFloorRaw != null ? `${protectionDisplay(p.protection.trailingFloorRaw, p.protection.quote)} ${p.protection.quote}` : (en ? "Waiting for +60%" : "Espera +60%")}</dd></div>
            <div className="min-w-0 rounded-lg bg-muted p-2"><dt className="text-muted-foreground">Take Profit</dt><dd className="mt-1 break-words font-medium">{step ? (en ? `Every +${step.stepPct}% · next +${(step.level + 1) * step.stepPct}%` : `Cada +${step.stepPct}% · próx. +${(step.level + 1) * step.stepPct}%`) : "—"}</dd></div>
          </dl>
          <p className="mt-1 text-xs text-muted-foreground">{p.protection?.checkedAt != null ? `${en ? "Last check" : "Última revisión"}: ${new Date(p.protection.checkedAt).toLocaleString(en ? "en-US" : "es", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : (en ? "Metrics appear after a protection check." : "Las métricas aparecen tras una revisión de protección.")}</p>
          <details open={!panel} className="mt-2"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">{en ? "Autopilot and exit settings" : "Ajustes del piloto y salida"}</summary>
          {!blocked && <div className="mt-3 space-y-1.5 border-t border-border pt-3">
            <p className="text-xs font-medium text-foreground">{en ? "Fees" : "Comisiones"}</p>
            <div role="group" aria-label={en ? `Fee mode for ${p.pair}` : `Modo de comisiones para ${p.pair}`} className="grid grid-cols-2 gap-1.5">
              <Button type="button" size="sm" variant={mode === "harvest" ? "default" : "outline"} className="min-h-10" aria-pressed={mode === "harvest"} disabled={stopped || feeMode.isPending} onClick={() => mode !== "harvest" && feeMode.mutate({ position: p.position, feeMode: "harvest" })}>Swap fees</Button>
              <Button type="button" size="sm" variant={mode === "compound" ? "default" : "outline"} className="min-h-10" aria-pressed={mode === "compound"} disabled={stopped || feeMode.isPending} onClick={() => mode !== "compound" && feeMode.mutate({ position: p.position, feeMode: "compound" })}>Autocompound</Button>
            </div>
            <p className="text-xs leading-4 text-muted-foreground">{mode === "compound" ? (en ? "Reinvests all fees inside the new range." : "Reinvierte todas las comisiones dentro del nuevo rango.") : (en ? `Swaps fees to ${quote} and leaves them in your wallet: on every recenter and, in between, whenever they reach ${quote === "USDC" ? "$1" : "0.005 SOL"}.` : `Convierte las comisiones a ${quote} y las deja en tu billetera: en cada recentrado y, entre recentrados, cuando llegan a ${quote === "USDC" ? "$1" : "0.005 SOL"}.`)}</p>
          </div>}
          <CustomProtectionControl position={p} en={en} pending={protection.isPending} onChange={(enabled, initialAmount) => protection.mutate({ position: p.position, enabled, ...(initialAmount ? { initialAmount } : {}) })} takePending={takeProfit.isPending} onTakeProfit={(choice) => takeProfit.mutate({ position: p.position, ...(choice ?? {}) })} />
          </details>
        </li>;
      })}
    </ul>}
    {open && !query.isPending && <Button variant="ghost" className="min-h-11 w-full" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw size={16} className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />{en ? "Refresh" : "Actualizar"}</Button>}
    {list.some(p => p.program === "dlmm-pro" && p.blocked === "permission") && <Button className="min-h-11 w-full" disabled={authorize.isPending || !session.autopilot} onClick={() => authorize.mutate()}>{authorize.isPending && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" />}{authorize.isPending ? (en ? "Verifying Pro authorization…" : "Verificando autorización Pro…") : (en ? "Authorize Pro Autopilot" : "Autorizar piloto Pro")}</Button>}
    {authorize.isError && <p role="alert" className="text-sm text-destructive">{en ? "Pro authorization could not be verified. Try again; no funds moved." : "No se pudo verificar la autorización Pro. Inténtalo de nuevo; no se movieron fondos."}</p>}
    {toggle.isError && <p role="alert" className="text-sm text-destructive">{en ? "The change could not be saved. Try again." : "No se pudo guardar el cambio. Inténtalo de nuevo."}</p>}
    {feeMode.isError && <p role="alert" className="text-sm text-destructive">{en ? "The fee mode could not be saved. Try again." : "No se pudo cambiar el modo de comisiones. Inténtalo de nuevo."}</p>}
    {takeProfit.isError && <p role="alert" className="text-sm text-destructive">{en ? "Take Profit could not be saved. Wait for any current operation to finish and try again." : "No se pudo guardar el Take Profit. Espera a que termine cualquier operación en curso y vuelve a intentarlo."}</p>}
    {protection.isError && <p role="alert" className="text-sm text-destructive">{en ? "Protection could not be saved. Wait for any current operation to finish, then try again." : "No se pudo guardar la protección. Espera a que termine cualquier operación en curso y vuelve a intentarlo."}</p>}
  </div>;
  return panel ? <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="min-h-11 w-full justify-between"><span className="flex items-center gap-2"><Radar size={18} />{en ? "My Meteora positions" : "Mis posiciones en Meteora"}</span></Button></DialogTrigger><ActionSheetContent className="sm:max-w-3xl" closeLabel={en ? "Close" : "Cerrar"}><DialogTitle className="pr-10 font-display text-lg">{en ? "My Meteora positions" : "Mis posiciones en Meteora"}</DialogTitle><DialogDescription className="sr-only">{en ? "Private position metrics and automatic exit settings" : "Métricas privadas de posiciones y ajustes de salida automática"}</DialogDescription>{content}</ActionSheetContent></Dialog> : content;
}
