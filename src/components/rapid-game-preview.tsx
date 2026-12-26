import { useState } from "react";
import { ArrowDown, ArrowUp, Check, ChevronRight, Clock3, Headphones, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** Isolated design study: no market queries, wallet access or financial actions. */
export function RapidGamePreview() {
  const { lang } = useI18n();
  const c = (es: string, en: string) => lang === "en" ? en : es;
  const [stage, setStage] = useState<"choose" | "active" | "result">("choose");
  const [coin, setCoin] = useState("BTC");
  const [amount, setAmount] = useState(5);
  const [side, setSide] = useState<"up" | "down">("up");
  const [auto, setAuto] = useState(false);
  const reset = () => { setStage("choose"); };
  return <main className="min-h-screen bg-background px-4 pb-24 pt-16 text-foreground sm:px-8 sm:pt-20">
    <div className="mx-auto max-w-5xl">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{c("Laboratorio · Rediseño", "Lab · Redesign")}</p><h1 className="mt-1 flex items-center gap-2 font-display text-xl font-bold sm:text-2xl"><Zap className="size-5 text-primary" />{c("Doble o Nada", "Double or Nothing")}</h1></div>
        <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">5 min</span>
      </header>
      <p className="mb-4 rounded-xl bg-muted/60 px-3 py-2 text-[11px] text-muted-foreground">{c("Vista de diseño. Datos inventados; no se envían jugadas ni se activa ningún permiso.", "Design preview. Made-up data; no plays are sent and no permissions are activated.")}</p>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl border border-border bg-muted/40 p-1" aria-label={c("Estados de ejemplo", "Example states")}>
            {(["choose", "active", "result"] as const).map((value, index) => <Button key={value} variant={stage === value ? "secondary" : "ghost"} className="h-11 rounded-lg px-1 text-xs text-foreground" aria-pressed={stage === value} onClick={() => setStage(value)}>{index + 1}. {value === "choose" ? c("Elegir", "Choose") : value === "active" ? c("En juego", "In play") : c("Resultado", "Result")}</Button>)}
          </div>
          <section aria-label={c("Juego de ejemplo", "Example game")} className="overflow-hidden rounded-3xl border border-primary/30 bg-card shadow-xl shadow-primary/5">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex gap-1">{["BTC", "ETH", "SOL"].map(value => <Button key={value} variant={coin === value ? "secondary" : "ghost"} className="h-11 rounded-xl px-3 text-xs text-foreground" disabled={stage !== "choose"} aria-pressed={coin === value} onClick={() => setCoin(value)}>{value}</Button>)}</div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{c("Ejemplo", "Example")}</span>
            </div>
            {stage !== "result" ? <div className="p-4 sm:p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div><p className="text-xs text-muted-foreground">{c("Precio ilustrativo", "Illustrative price")}</p><p className="mt-1 font-display text-3xl font-bold tracking-tight tabular-nums">{coin === "BTC" ? "$97,842.60" : coin === "ETH" ? "$3,420.80" : "$192.40"}</p><p className="mt-1 text-xs font-medium text-success">+0.08% <span className="font-normal text-muted-foreground">· {c("esta ronda", "this round")}</span></p></div>
                <div className="rounded-2xl border border-border bg-muted/50 px-3 py-2 text-center"><p className="text-[10px] text-muted-foreground">{c("Tiempo restante", "Time remaining")}</p><p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold tabular-nums"><Clock3 size={15} />02:18</p></div>
              </div>
              <svg viewBox="0 0 360 96" className="my-3 h-20 w-full text-success sm:h-24" role="img" aria-label={c("Gráfica ilustrativa de la ronda", "Illustrative round chart")}>
                <path d="M0 70H360 M0 30H360" fill="none" className="stroke-border" strokeDasharray="3 5" />
                <path d="M0 84 L20 72 L37 79 L56 62 L73 68 L90 53 L109 57 L127 42 L147 48 L167 29 L185 39 L208 27 L227 31 L246 18 L266 24 L285 10 L307 17 L332 8 L350 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                <circle cx="350" cy="12" r="4" fill="currentColor" />
              </svg>
              <div className="mb-3 flex items-center justify-between text-xs"><span className="text-muted-foreground">{c("Quién va ganando", "Who's ahead")}</span><span className="font-semibold text-success">{c("Sube", "Up")} · 58%</span></div>
              <div className="mb-4 flex h-1.5 overflow-hidden rounded-full bg-destructive/70"><span className="w-[58%] bg-success" /></div>
              {stage === "choose" ? <>
                <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5"><Headphones size={18} className="shrink-0 text-primary" /><div className="min-w-0"><p className="text-xs font-semibold">{c("Sofía · Impulso hacia arriba", "Sofía · Upward momentum")}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{c("Pista inventada, no una ventaja comprobada.", "Made-up hint, not a proven edge.")}</p></div></div>
                <div className="mb-3 grid grid-cols-4 gap-2">{[5, 10, 20, 50].map(value => <Button key={value} variant={amount === value ? "default" : "outline"} aria-pressed={amount === value} className="h-11 rounded-xl px-0" onClick={() => setAmount(value)}>${value}</Button>)}</div>
                <div className="grid grid-cols-2 gap-2">
                  <Button className="h-14 rounded-2xl bg-success text-success-foreground hover:bg-success/90" onClick={() => { setSide("up"); setStage("active"); }}><ArrowUp />{c("Sube", "Up")}</Button>
                  <Button className="h-14 rounded-2xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { setSide("down"); setStage("active"); }}><ArrowDown />{c("Baja", "Down")}</Button>
                </div>
                <p className="mt-2 text-center text-[10px] text-muted-foreground">{c("Toca un lado para ver la tarjeta siguiente. No se envía una orden.", "Tap a side to see the next card. No order is sent.")}</p>
              </> : <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4" role="status">
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-semibold"><Check size={16} className="text-primary" />{c("Jugada de ejemplo activa", "Example play active")}</span><span className="font-bold">${amount}</span></div>
                <p className="mt-1 text-xs text-muted-foreground">{coin} · 5 min · {side === "up" ? c("Sube", "Up") : c("Baja", "Down")}</p>
                <p className="mt-3 text-xs text-muted-foreground">{c("Aquí verías tu posición y su valor de venta actual.", "Your position and its current sale value would appear here.")}</p>
                <Button variant="outline" className="mt-3 h-11 w-full rounded-xl" onClick={() => setStage("result")}>{c("Ver resultado de ejemplo", "View example result")}<ChevronRight /></Button>
              </div>}
            </div> : <div className="px-5 py-8 text-center sm:py-12">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-success/10 text-success"><Check size={30} /></span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{c("Resultado ilustrativo", "Illustrative result")}</p>
              <h2 className="mt-2 font-display text-3xl font-bold">{c("Ronda completada", "Round complete")}</h2>
              <p className="mx-auto mt-3 max-w-xs text-sm text-muted-foreground">{c("El recibo real mostraría los dólares recibidos y las comisiones. Este ejemplo no calcula ganancias.", "The real receipt would show dollars received and fees. This example does not calculate profit.")}</p>
              <Button className="mt-6 h-12 w-full rounded-xl" onClick={reset}>{c("Volver a jugar", "Play again")}<ChevronRight /></Button>
              <Button variant="ghost" className="mt-2 h-11 text-xs" onClick={reset}>{c("Terminar vista previa", "End preview")}</Button>
            </div>}
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-[10px] text-muted-foreground"><span>Polymarket · {c("Concepto visual", "Visual concept")}</span><span>{c("Sin apalancamiento", "No leverage")}</span></div>
          </section>
        </div>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-5"><p className="text-[10px] font-semibold uppercase tracking-widest text-primary">{c("Idea opcional · No disponible", "Optional idea · Unavailable")}</p><h2 className="mt-2 flex items-center gap-2 font-display text-lg font-bold"><ShieldCheck size={19} />{c("Auto-cierre", "Auto-close")}</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{c("Así se vería el permiso para cerrar una posición. Todavía no está conectado.", "This is how permission to close a position could look. It is not connected yet.")}</p>
            <Button variant={auto ? "secondary" : "outline"} aria-pressed={auto} className="mt-4 h-11 w-full rounded-xl text-xs" onClick={() => setAuto(!auto)}>{auto ? c("Ocultar ejemplo", "Hide example") : c("Ver ejemplo de límites", "View example limits")}</Button>
            {auto && <div className="mt-3 space-y-3 rounded-xl bg-muted/50 p-3 text-xs"><p className="flex justify-between"><span>{c("Objetivo de ganancia", "Profit target")}</span><strong>+25%</strong></p><p className="flex justify-between"><span>{c("Intentar cortar pérdida", "Attempt to limit loss")}</span><strong>−30%</strong></p><p className="text-[11px] leading-relaxed text-muted-foreground">{c("Porcentajes de ejemplo, no aprobados. El precio de salida no está garantizado. Requiere validar un permiso limitado y revocable.", "Example percentages, not approved. Exit price is not guaranteed. A restricted, revocable permission must be validated.")}</p></div>}
          </section>
          <section className="rounded-2xl border border-border p-5"><h2 className="text-sm font-semibold">{c("Menos pasos. Más claridad.", "Fewer steps. More clarity.")}</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{c("Monto → lado → seguimiento → recibo. Una sola tarjeta; sin reinvertir automáticamente ni subir el monto después de perder.", "Amount → side → tracking → receipt. One card; no automatic reinvestment or raised stakes after a loss.")}</p><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c("Doble o Nada real sigue igual. Esta vista no integra Jupiter 1000x ni demuestra mayor rentabilidad.", "Live Double or Nothing is unchanged. This preview does not integrate Jupiter 1000x or demonstrate higher profitability.")}</p></section>
        </aside>
      </div>
    </div>
  </main>;
}