import { ShieldCheck } from "lucide-react";
import { useT } from "@/lib/i18n";

export type SignalKind = "network" | "cancel" | "busy" | "funds";

/** Picks the friendly scenario from the raw message: balance too low, cancelled approval, network busy/rejected, or slow connection. */
export function signalKind(message: string): SignalKind {
  const m = message.toLowerCase();
  if (/no alcanza|saldo insuficiente|suficientes dólares|necesitas más saldo|insufficient|not enough|don't cover|doesn't cover|isn't enough|need more (funds|balance)/.test(m)) return "funds";
  if (/cancel|rechaz(aste|ó la firma)|user rejected|denied/.test(m)) return "cancel";
  if (/rechaz|precio|movería|ocupad|congest|tráfico|slippage|minutos/.test(m)) return "busy";
  return "network";
}

/** Calm, animated, slightly funny notice for failures: money is safe first, then "check your Wi-Fi/signal". */
export function SignalErrorCard({ message, kind, charged = false, compactDeposit = false, className = "" }: { message?: string | null | undefined; kind?: SignalKind; /** Something was already paid in this same attempt: never claim that nothing was charged. */ charged?: boolean; compactDeposit?: boolean; className?: string }) {
  const t = useT();
  const k = kind ?? signalKind(message ?? "");
  // Presentation only: never disguise a rejection, ownership gate or unknown outcome as a routine pause.
  const simplePause = compactDeposit && (k === "network" || k === "busy") && !/rechaz|reject|pertenec|belong|bloquead|locked|permiso|permission|confirmación tarda|confirmation.*usual|revisa tu billetera|check your wallet|tardó demasiado|took too long/i.test(message ?? "");
  if (simplePause) return <div role="status" className={`grid gap-2 rounded-xl bg-muted p-3 text-sm ${className}`}>
    <p className="font-medium">{t("Presiona para continuar.")}</p>
    <details className="text-xs leading-5 text-muted-foreground">
      <summary className="cursor-pointer">{t("Ver detalle")}</summary>
      <p className="mt-2">{message}</p>
    </details>
  </div>;
  const copy = {
    network: { icon: "📡", title: t("Parece que el internet tuvo un hipo (o la antena se fue a tomar un café ☕)"), body: t("La confirmación no alcanzó a pasar a tiempo. Échale un ojo a tu Wi-Fi o datos móviles y dale otro toque.") },
    cancel: { icon: "📶", title: t("¿Te quedaste sin señal o te entró una llamada?"), body: t("La aprobación no se completó. Cuando tengas buena señal, puedes reanudar.") },
    funds: { icon: "💵", title: t("Tu saldo disponible no alcanza para este monto"), body: t("No es un problema de conexión. Baja el monto a tu saldo disponible o añade USDC y sigue aquí mismo.") },
    busy: { icon: "🚦", title: t("Hora pico en la autopista digital"), body: t("Hubo mucho tráfico en este momento y la operación se pausó para protegerte. Espera unos segundos y vuelve a intentar.") },
  }[k];
  if (compactDeposit) return <div role="alert" className={`grid gap-2 rounded-xl bg-muted p-3 text-sm ${className}`}>
    <p className="font-medium">{k === "funds" ? copy.title : t(k === "cancel" ? "La aprobación no se completó." : "No se pudo completar el depósito.")}</p>
    {k === "funds" && <p className="text-xs leading-5 text-muted-foreground">{copy.body}</p>}
    {message && <p className="text-xs leading-5 text-muted-foreground">{message}</p>}
  </div>;
  return <div role="alert" className={`signal-pop grid gap-2 rounded-2xl border border-border/80 bg-secondary/60 p-4 text-sm ${className}`}>
    <div className="flex items-start gap-3">
      <div aria-hidden className="relative grid size-11 shrink-0 place-items-center">
        <span className="signal-wave absolute inset-0 rounded-full bg-primary/20" />
        <span className="signal-wave absolute inset-0 rounded-full bg-primary/15 [animation-delay:0.6s]" />
        <span className="relative text-xl">{copy.icon}</span>
      </div>
      <div className="min-w-0">
        <p className="font-semibold leading-5 text-foreground">{copy.title}</p>
        <p className="mt-1 leading-5 text-muted-foreground">{copy.body}</p>
      </div>
      <div aria-hidden className="ml-auto flex h-5 shrink-0 items-end gap-0.5">
        {[0, 1, 2, 3].map((i) => <span key={i} className="signal-bar w-1 rounded-sm bg-primary/70" style={{ height: `${(i + 1) * 25}%`, animationDelay: `${i * 0.15}s` }} />)}
      </div>
    </div>
    {!charged && <p className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs font-medium text-foreground"><ShieldCheck size={14} className="shrink-0 text-primary" />{t("Tus dólares están seguros. No se cobró nada.")}</p>}
    {message && <p className="text-[11px] leading-4 text-muted-foreground/80">{message}</p>}
  </div>;
}
