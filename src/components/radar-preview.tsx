import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Clock3, Flame, Headphones, Radar, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

/** Design-only examples. No market reads, signing, balances or persistent game state. */
export function RadarPreview() {
  const { lang } = useI18n();
  const copy = (es: string, en: string) => lang === "en" ? en : es;
  const [amount, setAmount] = useState(5);
  const [side, setSide] = useState<"up" | "down" | null>(null);
  return <main className="min-h-screen bg-background px-4 pb-24 pt-20 text-foreground sm:px-8">
    <div className="mx-auto max-w-6xl">
      <header className="mb-7 max-w-xl">
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"><Radar size={16} />{copy("Laboratorio de juego", "Game lab")}</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Radar <span className="text-primary">5M</span></h1>
        <p className="mt-2 text-sm text-muted-foreground">{copy("Una pista. Tu decisión. Cinco minutos.", "One hint. Your choice. Five minutes.")}</p>
        <p className="mt-3 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{copy("Vista de diseño · Todos los precios, pistas y resultados son inventados. Aquí no se juega con dinero.", "Design preview · All prices, hints and results are made up. No money is played here.")}</p>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <section aria-label={copy("Tarjeta de pista", "Hint card")} className="overflow-hidden rounded-3xl border border-primary/40 bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs"><span className="font-semibold">01 · {copy("Encuentra tu momento", "Find your moment")}</span><span className="text-muted-foreground">{copy("Ejemplo", "Example")}</span></div>
          <div className="p-5">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid size-10 place-items-center rounded-full bg-primary/10 font-bold text-primary">Ξ</span><div><h2 className="font-bold">Ethereum</h2><p className="text-xs text-muted-foreground">ETH · 5 min</p></div></div><div className="flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-2 text-sm font-semibold tabular-nums"><Clock3 size={14} />02:18</div></div>
            <p className="mt-5 text-xs text-muted-foreground">{copy("Precio ilustrativo", "Illustrative price")}</p><p className="mt-1 font-display text-3xl font-bold tabular-nums">$3,420.80</p>
            <svg viewBox="0 0 300 62" className="my-3 h-16 w-full text-success" role="img" aria-label={copy("Trayectoria ascendente ilustrativa", "Illustrative upward path")}><path d="M0 50 H300 M0 25 H300" className="stroke-border" fill="none" strokeDasharray="3 6" /><path d="M2 52 L24 47 L45 49 L64 34 L86 39 L110 28 L132 31 L158 17 L180 23 L204 13 L225 19 L248 8 L272 12 L298 3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div className="rounded-2xl border border-success/25 bg-success/10 p-3.5"><p className="flex items-center gap-2 text-sm font-semibold text-success"><Headphones size={17} />{copy("Pista de Sofía: Sube", "Sofía's hint: Up")}</p><p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{copy("El impulso acompaña al precio. Una pista orienta; no asegura un acierto.", "Momentum follows the price. A hint guides you; it does not ensure a win.")}</p><div className="mt-3 flex justify-between text-xs"><span>{copy("Cuota de Sube", "Up odds")}</span><strong>58%</strong></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full w-[58%] rounded-full bg-success" /></div></div>
            <p className="mb-2 mt-4 text-xs font-semibold">{copy("Tu monto de ejemplo", "Your example amount")}</p><div className="grid grid-cols-4 gap-2">{[5, 10, 20, 50].map(value => <Button key={value} variant={amount === value ? "default" : "outline"} aria-pressed={amount === value} onClick={() => setAmount(value)} className="h-11 rounded-xl px-0">${value}</Button>)}</div>
            <div className="mt-3 grid grid-cols-2 gap-2"><Button variant={side === "up" ? "default" : "outline"} className="h-12 rounded-xl" aria-pressed={side === "up"} onClick={() => setSide("up")}><ArrowUp />{copy("Sube", "Up")}</Button><Button variant={side === "down" ? "default" : "outline"} className="h-12 rounded-xl" aria-pressed={side === "down"} onClick={() => setSide("down")}><ArrowDown />{copy("Baja", "Down")}</Button></div>
            <p role="status" className="mt-3 min-h-8 text-center text-xs text-muted-foreground">{side ? copy(`Selección de ejemplo: ${side === "up" ? "Sube" : "Baja"} · $${amount}. No se envió ninguna jugada.`, `Example selection: ${side === "up" ? "Up" : "Down"} · $${amount}. No play was sent.`) : copy("Toca un lado para probar el diseño.", "Tap a side to try the design.")}</p>
          </div>
        </section>
        <section aria-label={copy("Tarjeta de espera", "Wait card")} className="rounded-3xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs"><span className="font-semibold">02 · {copy("También puedes pasar", "You can also pass")}</span><span className="text-muted-foreground">{copy("Ejemplo", "Example")}</span></div>
          <div className="p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Bitcoin · 5 min</h2><Clock3 size={18} className="text-muted-foreground" /></div>
            <div className="my-6 grid place-items-center"><div className="grid size-24 place-items-center rounded-full border border-dashed border-border bg-muted/50"><Radar size={42} className="text-muted-foreground" /></div></div>
            <h3 className="text-center font-display text-2xl font-bold">{copy("Mejor esperar", "Better to wait")}</h3><p className="mx-auto mt-2 max-w-xs text-center text-sm leading-relaxed text-muted-foreground">{copy("Precio sin dirección clara. No hace falta jugar cada ronda.", "No clear price direction. You don't need to play every round.")}</p>
            <div className="mt-5 space-y-3 rounded-2xl bg-muted/50 p-4 text-xs"><div className="flex justify-between gap-2"><span className="text-muted-foreground">{copy("Impulso", "Momentum")}</span><strong>{copy("Mixto", "Mixed")}</strong></div><div className="flex justify-between gap-2"><span className="text-muted-foreground">{copy("Cuotas del ejemplo", "Example odds")}</span><strong>51% / 49%</strong></div><div className="flex justify-between gap-2"><span className="text-muted-foreground">{copy("Pista", "Hint")}</span><strong>{copy("Sin señal", "No signal")}</strong></div></div>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck size={16} />{copy("Pasar también es una decisión.", "Passing is a choice too.")}</p>
          </div>
        </section>
        <section aria-label={copy("Tarjeta de racha", "Streak card")} className="rounded-3xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs"><span className="font-semibold">03 · {copy("Tu recorrido", "Your journey")}</span><span className="text-muted-foreground">{copy("Ejemplo", "Example")}</span></div>
          <div className="p-5"><div className="flex items-center gap-2 text-primary"><Flame size={20} /><h2 className="font-bold">{copy("Racha personal", "Personal streak")}</h2></div><p className="mt-5 font-display text-5xl font-bold tracking-tight">3 <span className="text-base font-medium text-muted-foreground">{copy("aciertos seguidos", "wins in a row")}</span></p>
            <div className="my-5 flex gap-2" aria-label={copy("Tres aciertos ilustrativos", "Three illustrative wins")}>{[1, 2, 3].map(n => <span key={n} className="grid size-11 place-items-center rounded-full border border-success/30 bg-success/10 text-success"><Check size={19} /></span>)}</div>
            <div className="rounded-2xl border border-border p-4"><p className="text-sm font-semibold">{copy("Buen momento para una pausa", "A good time for a break")}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy("La racha cuenta tu historia, no predice la próxima ronda. Mantén tu monto; no necesitas aumentarlo.", "A streak tells your story, not the next round's outcome. Keep your amount; you don't need to raise it.")}</p></div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{copy("Sin bonos por seguir jugando ni castigos por parar.", "No bonuses for continuing or penalties for stopping.")}</p>
          </div>
        </section>
      </div>
      <footer className="mt-6 max-w-2xl text-xs leading-relaxed text-muted-foreground">{copy("Concepto para rondas de Polymarket. Las pistas todavía no están conectadas ni han sido evaluadas; no representan una ventaja demostrada. Doble o Nada sigue igual.", "Concept for Polymarket rounds. Hints are not connected or evaluated yet; they do not represent a proven edge. Double or Nothing is unchanged.")}</footer>
    </div>
  </main>;
}