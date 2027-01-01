import { useState } from "react";
import { ShieldCheck, Loader2, Target } from "lucide-react";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";
import { protectionDisplay, stepTakeProfit, TAKE_PROFIT_STEP_MAX, TAKE_PROFIT_STEP_MIN } from "@/lib/custom-protection";
import type { CustomPosition } from "@/lib/custom-positions";

/** An explicit, owner-only choice. No money action is started by this control. */
export type TakeProfitChoice = { stepPct: number };
export function CustomProtectionControl({ position: p, en, pending, onChange, takePending = false, onTakeProfit }: { position: CustomPosition; en: boolean; pending: boolean; onChange: (enabled: boolean, initialAmount?: string) => void; takePending?: boolean; onTakeProfit?: (choice: TakeProfitChoice | null) => void }) {
  const [initial, setInitial] = useState("");
  const [pct, setPct] = useState("");
  const protection = p.protection;
  const stopped = !!protection && protection.status !== "watching";
  const label = en ? `Protection for ${p.pair}` : `Protección para ${p.pair}`;
  const goal = stepTakeProfit(protection);
  const money = protection?.quote ?? p.quote ?? "";
  const pctOk = /^\d{1,4}$/.test(pct) && Number(pct) >= TAKE_PROFIT_STEP_MIN && Number(pct) <= TAKE_PROFIT_STEP_MAX;
  const minimum = money === "USDC" ? "1 USDC" : "0.005 SOL";
  const busy = pending || takePending;
  return <div className="mt-3 space-y-2 border-t border-border pt-3">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="shrink-0 text-primary" />{en ? "Capital protection" : "Protección del capital"}{pending && <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />}</span>
      <Switch aria-label={label} checked={protection?.enabled ?? false} disabled={pending || stopped || !!p.blocked || p.paused} onCheckedChange={enabled => onChange(enabled, initial || undefined)} />
    </div>
    <p className="text-xs leading-5 text-muted-foreground">{en ? "No initial stop loss. At +60% total gain, a trailing floor protects 80% of your highest gain. It only rises, and only the floor closes the position; Take Profit harvests fees and keeps it open." : "Sin stop loss inicial. Desde +60% de ganancia total, el piso móvil protege el 80% de tu ganancia máxima. Solo sube y es el único que cierra la posición; el Take Profit cosecha comisiones y la deja abierta."}</p>
    {protection?.enabled ? <div className="space-y-1 text-xs leading-5">
      <p>{en ? "Starting capital" : "Capital inicial"}: {protectionDisplay(protection.initialRaw, protection.quote)} {protection.quote}</p>
      <p>{en ? "Confirmed harvests" : "Cosechas confirmadas"}: {protectionDisplay(protection.earnedRaw, protection.quote)} {protection.quote}</p>
      <p className="font-medium">{protection.status === "closed" ? (en ? "Exit confirmed · no automatic reopening" : "Salida confirmada · sin reapertura automática") : protection.status === "blocked" ? (en ? "Exit pending · recentring stopped" : "Salida pendiente · recentrado detenido") : protection.status === "exiting" ? (en ? "Preparing protective exit" : "Preparando salida de protección") : protection.trailingFloorRaw != null ? `${en ? "Current floor" : "Piso actual"}: ${protectionDisplay(protection.trailingFloorRaw, protection.quote)} ${protection.quote}${protection.breachAt !== null ? (en ? " · confirming drop" : " · confirmando caída") : ""}` : (en ? "Floor inactive · waiting for +60%" : "Piso inactivo · espera +60%")}</p>
    </div> : !p.blocked && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-2">{en ? "Use a different starting capital" : "Usar otro capital inicial"}</summary><label className="mt-1 block space-y-1"><span>{en ? "Starting capital" : "Capital inicial"} ({p.quote})</span><Input aria-label={en ? `Starting capital for ${p.pair}` : `Capital inicial para ${p.pair}`} inputMode="decimal" value={initial} onChange={e => setInitial(e.target.value)} placeholder={en ? "Use current position value" : "Usar valor actual de la posición"} className="min-h-11 text-sm" /></label></details>}
    {onTakeProfit && protection?.enabled && protection.status === "watching" && <div className="space-y-2 border-t border-border pt-3">
      <p className="flex items-center gap-2 text-sm font-medium"><Target size={16} className="shrink-0 text-primary" />Take Profit{takePending && <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />}</p>
      {goal ? <>
        <p className="text-xs font-medium leading-5">{en ? `Every +${goal.stepPct}% PnL · next harvest at +${(goal.level + 1) * goal.stepPct}%` : `Cada +${goal.stepPct}% de PnL · próxima cosecha en +${(goal.level + 1) * goal.stepPct}%`}{goal.pendingLevel != null ? (en ? " · harvesting" : " · cosechando") : goal.hitAt !== null ? (en ? " · confirming" : " · confirmando") : ""}</p>
        <Button type="button" size="sm" variant="outline" className="min-h-10 w-full" disabled={busy} onClick={() => onTakeProfit(null)}>{en ? "Remove Take Profit" : "Quitar Take Profit"}</Button>
      </> : <>
        <div role="group" aria-label={en ? `Quick Take Profit for ${p.pair}` : `Take Profit rápido para ${p.pair}`} className="grid grid-cols-3 gap-1.5">
          {[20, 30, 50].map(n => <Button key={n} type="button" size="sm" variant="outline" className="min-h-10" disabled={busy} onClick={() => onTakeProfit({ stepPct: n })}>+{n}%</Button>)}
        </div>
        <label className="block space-y-1 text-xs text-muted-foreground"><span>{en ? "Step (% of PnL, 5 to 1000)" : "Escalón (% de PnL, de 5 a 1000)"}</span><Input aria-label={en ? `PnL step for ${p.pair}` : `Escalón de PnL para ${p.pair}`} inputMode="numeric" value={pct} onChange={e => setPct(e.target.value)} placeholder="30" className="min-h-11 text-sm" /></label>
        <Button type="button" size="sm" className="min-h-10 w-full" disabled={busy || !pctOk} onClick={() => onTakeProfit({ stepPct: Number(pct) })}>{en ? "Save Take Profit" : "Guardar Take Profit"}</Button>
      </>}
      <p className="text-xs leading-5 text-muted-foreground">{en ? `Each time your PnL (position value plus confirmed harvests against starting capital) climbs another step on two checks in a row, pending fees are harvested to ${money} and liquidity stays open. A step is never harvested twice. Below ${minimum} in fees it waits. Steps already passed when you save are not harvested.` : `Cada vez que tu PnL (valor de la posición más cosechas confirmadas frente al capital inicial) sube otro escalón en dos revisiones seguidas, se cosechan las comisiones pendientes a ${money} y la liquidez sigue abierta. Un escalón nunca se cosecha dos veces. Con menos de ${minimum} en comisiones, espera. Los escalones ya superados al guardar no se cosechan.`}</p>
    </div>}
    <p className="text-xs leading-5 text-muted-foreground">{en ? "Estimated in the pair's currency, including harvests since activation. Exit impact is capped at 5%; if a safe exit fails, recentring stops. Capital is not guaranteed." : "Estimado en la moneda del par, contando cosechas desde la activación. La salida limita el impacto al 5%; si no puede salir con seguridad, se detiene el recentrado. No garantiza el capital."}</p>
  </div>;
}