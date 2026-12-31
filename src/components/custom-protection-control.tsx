import { useState } from "react";
import { ShieldCheck, Loader2 } from "lucide-react";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";
import { protectionDisplay } from "@/lib/custom-protection";
import type { CustomPosition } from "@/lib/custom-positions";

/** An explicit, owner-only choice. No money action is started by this control. */
export function CustomProtectionControl({ position: p, en, pending, onChange }: { position: CustomPosition; en: boolean; pending: boolean; onChange: (enabled: boolean, initialAmount?: string) => void }) {
  const [initial, setInitial] = useState("");
  const protection = p.protection;
  const stopped = !!protection && protection.status !== "watching";
  const label = en ? `Protection for ${p.pair}` : `Protección para ${p.pair}`;
  return <div className="mt-3 space-y-2 border-t border-border pt-3">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="shrink-0 text-primary" />{en ? "Capital protection" : "Protección del capital"}{pending && <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />}</span>
      <Switch aria-label={label} checked={protection?.enabled ?? false} disabled={pending || stopped || !!p.blocked || p.paused} onCheckedChange={enabled => onChange(enabled, initial || undefined)} />
    </div>
    <p className="text-xs leading-5 text-muted-foreground">{en ? "Floor −20% → 0% at +20% → +20% at +40%. Two checks below the floor trigger an exit, not a new deposit." : "Piso −20% → 0% al llegar a +20% → +20% al llegar a +40%. Dos revisiones bajo el piso activan una salida, no un nuevo depósito."}</p>
    {protection?.enabled ? <div className="space-y-1 text-xs leading-5">
      <p>{en ? "Starting capital" : "Capital inicial"}: {protectionDisplay(protection.initialRaw, protection.quote)} {protection.quote}</p>
      <p>{en ? "Confirmed harvests" : "Cosechas confirmadas"}: {protectionDisplay(protection.earnedRaw, protection.quote)} {protection.quote}</p>
      <p className="font-medium">{protection.status === "closed" ? (en ? "Exit confirmed · no automatic reopening" : "Salida confirmada · sin reapertura automática") : protection.status === "blocked" ? (en ? "Exit pending · recentring stopped" : "Salida pendiente · recentrado detenido") : protection.status === "exiting" ? (en ? "Preparing protective exit" : "Preparando salida de protección") : `${en ? "Current floor" : "Piso actual"}: ${protection.floorBps === -2000 ? "−20%" : protection.floorBps === 0 ? "0%" : "+20%"}${protection.breachAt !== null ? (en ? " · confirming drop" : " · confirmando caída") : ""}`}</p>
    </div> : !p.blocked && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-2">{en ? "Use a different starting capital" : "Usar otro capital inicial"}</summary><label className="mt-1 block space-y-1"><span>{en ? "Starting capital" : "Capital inicial"} ({p.quote})</span><Input aria-label={en ? `Starting capital for ${p.pair}` : `Capital inicial para ${p.pair}`} inputMode="decimal" value={initial} onChange={e => setInitial(e.target.value)} placeholder={en ? "Use current position value" : "Usar valor actual de la posición"} className="min-h-11 text-sm" /></label></details>}
    <p className="text-xs leading-5 text-muted-foreground">{en ? "Estimated in the pair's currency, including harvests since activation. Exit impact is capped at 5%; if a safe exit fails, recentring stops. Capital is not guaranteed." : "Estimado en la moneda del par, contando cosechas desde la activación. La salida limita el impacto al 5%; si no puede salir con seguridad, se detiene el recentrado. No garantiza el capital."}</p>
  </div>;
}