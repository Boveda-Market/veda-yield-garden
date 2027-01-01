import { useState } from "react";
import { ShieldCheck, Loader2, Target } from "lucide-react";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";
import { priceText, protectionDisplay } from "@/lib/custom-protection";
import type { CustomPosition } from "@/lib/custom-positions";

/** An explicit, owner-only choice. No money action is started by this control. */
export type TakeProfitChoice = { pct?: number; price?: string };
export function CustomProtectionControl({ position: p, en, pending, onChange, takePending = false, onTakeProfit }: { position: CustomPosition; en: boolean; pending: boolean; onChange: (enabled: boolean, initialAmount?: string) => void; takePending?: boolean; onTakeProfit?: (choice: TakeProfitChoice | null) => void }) {
  const [initial, setInitial] = useState("");
  const [pct, setPct] = useState("");
  const [price, setPrice] = useState("");
  const protection = p.protection;
  const stopped = !!protection && protection.status !== "watching";
  const label = en ? `Protection for ${p.pair}` : `Protección para ${p.pair}`;
  const goal = protection?.takeProfit ?? null;
  const money = protection?.quote ?? p.quote ?? "";
  const priceOk = /^\d{1,12}(\.\d{1,12})?$/.test(price) && Number(price) > 0;
  const pctOk = /^\d{1,6}(\.\d{1,2})?$/.test(pct) && Number(pct) >= 1;
  const busy = pending || takePending;
  return <div className="mt-3 space-y-2 border-t border-border pt-3">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="shrink-0 text-primary" />{en ? "Capital protection" : "Protección del capital"}{pending && <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />}</span>
      <Switch aria-label={label} checked={protection?.enabled ?? false} disabled={pending || stopped || !!p.blocked || p.paused} onCheckedChange={enabled => onChange(enabled, initial || undefined)} />
    </div>
    <p className="text-xs leading-5 text-muted-foreground">{en ? "No initial stop loss. At +60% total gain, a trailing floor protects 80% of your highest gain. It only rises. The floor or Take Profit closes the position, whichever confirms first." : "Sin stop loss inicial. Desde +60% de ganancia total, el piso móvil protege el 80% de tu ganancia máxima. Solo sube. Cierra el primero que se confirme: piso o Take Profit."}</p>
    {protection?.enabled ? <div className="space-y-1 text-xs leading-5">
      <p>{en ? "Starting capital" : "Capital inicial"}: {protectionDisplay(protection.initialRaw, protection.quote)} {protection.quote}</p>
      <p>{en ? "Confirmed harvests" : "Cosechas confirmadas"}: {protectionDisplay(protection.earnedRaw, protection.quote)} {protection.quote}</p>
      <p className="font-medium">{protection.status === "closed" ? (en ? "Exit confirmed · no automatic reopening" : "Salida confirmada · sin reapertura automática") : protection.status === "blocked" ? (en ? "Exit pending · recentring stopped" : "Salida pendiente · recentrado detenido") : protection.status === "exiting" ? (en ? "Preparing protective exit" : "Preparando salida de protección") : protection.trailingFloorRaw != null ? `${en ? "Current floor" : "Piso actual"}: ${protectionDisplay(protection.trailingFloorRaw, protection.quote)} ${protection.quote}${protection.breachAt !== null ? (en ? " · confirming drop" : " · confirmando caída") : ""}` : (en ? "Floor inactive · waiting for +60%" : "Piso inactivo · espera +60%")}</p>
    </div> : !p.blocked && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-2">{en ? "Use a different starting capital" : "Usar otro capital inicial"}</summary><label className="mt-1 block space-y-1"><span>{en ? "Starting capital" : "Capital inicial"} ({p.quote})</span><Input aria-label={en ? `Starting capital for ${p.pair}` : `Capital inicial para ${p.pair}`} inputMode="decimal" value={initial} onChange={e => setInitial(e.target.value)} placeholder={en ? "Use current position value" : "Usar valor actual de la posición"} className="min-h-11 text-sm" /></label></details>}
    {onTakeProfit && protection?.enabled && protection.status === "watching" && <div className="space-y-2 border-t border-border pt-3">
      <p className="flex items-center gap-2 text-sm font-medium"><Target size={16} className="shrink-0 text-primary" />Take Profit{takePending && <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />}</p>
      <p className="text-xs leading-5 text-muted-foreground">{protection.price ? `${en ? "Pool price at last check" : "Precio del pool en la última revisión"}: ${priceText(protection.price)} ${money}` : (en ? "The pool price will show after the next check." : "El precio del pool aparecerá tras la próxima revisión.")}</p>
      {goal ? <>
        <p className="text-xs font-medium leading-5">{en ? "Goal" : "Meta"}: {priceText(goal.target)} {money}{goal.pct !== null ? ` (+${goal.pct}% ${en ? "from" : "desde"} ${priceText(goal.base)})` : ""}{goal.hitAt !== null ? (en ? " · confirming" : " · confirmando") : ""}</p>
        <Button type="button" size="sm" variant="outline" className="min-h-10 w-full" disabled={busy} onClick={() => onTakeProfit(null)}>{en ? "Remove Take Profit" : "Quitar Take Profit"}</Button>
      </> : <>
        <div role="group" aria-label={en ? `Quick Take Profit for ${p.pair}` : `Take Profit rápido para ${p.pair}`} className="grid grid-cols-3 gap-1.5">
          {[30, 50, 100].map(n => <Button key={n} type="button" size="sm" variant="outline" className="min-h-10" disabled={busy} onClick={() => onTakeProfit({ pct: n })}>+{n}%</Button>)}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <label className="space-y-1 text-xs text-muted-foreground"><span>{en ? "% price rise" : "% de subida del precio"}</span><Input aria-label={en ? `Price rise percent for ${p.pair}` : `Porcentaje de subida para ${p.pair}`} inputMode="decimal" value={pct} onChange={e => { setPct(e.target.value); setPrice(""); }} placeholder="75" className="min-h-11 text-sm" /></label>
          <label className="space-y-1 text-xs text-muted-foreground"><span>{en ? `Target price (${money})` : `Precio objetivo (${money})`}</span><Input aria-label={en ? `Target price for ${p.pair}` : `Precio objetivo para ${p.pair}`} inputMode="decimal" value={price} onChange={e => { setPrice(e.target.value); setPct(""); }} placeholder={protection.price ? priceText(protection.price * 1.5) : "0.00"} className="min-h-11 text-sm" /></label>
        </div>
        <Button type="button" size="sm" className="min-h-10 w-full" disabled={busy || !(priceOk || pctOk)} onClick={() => onTakeProfit(priceOk ? { price } : { pct: Number(pct) })}>{en ? "Save Take Profit" : "Guardar Take Profit"}</Button>
      </>}
      <p className="text-xs leading-5 text-muted-foreground">{en ? `When the coin's pool price reaches the goal on two checks in a row, the position closes and everything is converted to ${money}. Exit impact is capped at 5%; the final price is not guaranteed.` : `Cuando el precio de la moneda en el pool llega a la meta en dos revisiones seguidas, la posición se cierra y todo se convierte a ${money}. La salida limita el impacto al 5%; no garantiza el precio final.`}</p>
    </div>}
    <p className="text-xs leading-5 text-muted-foreground">{en ? "Estimated in the pair's currency, including harvests since activation. Exit impact is capped at 5%; if a safe exit fails, recentring stops. Capital is not guaranteed." : "Estimado en la moneda del par, contando cosechas desde la activación. La salida limita el impacto al 5%; si no puede salir con seguridad, se detiene el recentrado. No garantiza el capital."}</p>
  </div>;
}