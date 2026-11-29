import { Check } from "lucide-react";
import { useT } from "@/lib/i18n";
import { TokenIcon } from "@/components/token-icon";
import type { StrategyJournal } from "@/lib/strategy-flow";

type Leg = "btc" | "trump";
type Phase = { pct: number; text: string; active: Leg | null; done: Record<Leg, boolean> };

/** Maps the live operation record to a calm progress view; never claims a step is done before its check confirmed it. */
export function strategyPhase(j: StrategyJournal | null): Phase {
  const st = (id: string) => j?.steps.find((s) => s.id === id)?.state;
  const done = { btc: st("btc") === "confirmed", trump: st("trump") === "confirmed" };
  if (done.btc && done.trump) return { pct: 96, text: "Vinculando tu estrategia…", active: null, done };
  if (done.btc) {
    const s = st("trump");
    return { pct: s === "pending" ? 82 : s === "signing" ? 66 : 58, text: s === "pending" ? "Confirmando depósito en TRUMP…" : "Preparando depósito en TRUMP…", active: "trump", done };
  }
  const s = st("btc");
  if (s === "pending") return { pct: 40, text: "Confirmando depósito en Bitcoin…", active: "btc", done };
  if (s === "signing") return { pct: 24, text: "Preparando depósito en Bitcoin…", active: "btc", done };
  return { pct: j ? 14 : 6, text: "Preparando tu estrategia…", active: j ? "btc" : null, done };
}

export function StrategyProgress({ journal }: { journal: StrategyJournal | null }) {
  const t = useT();
  const p = strategyPhase(journal);
  return <section role="status" aria-live="polite" className="grid gap-3 rounded-2xl border border-border bg-card p-4">
    <div className="relative h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={t("Progreso de la estrategia")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.pct}>
      <div className="strategy-bar h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${p.pct}%` }} />
    </div>
    <div className="grid grid-cols-2 gap-3">{(["btc", "trump"] as const).map((id) => {
      const on = p.active === id, ok = p.done[id];
      return <div key={id} className={`flex min-w-0 items-center gap-2 rounded-xl border p-2.5 transition-colors ${ok ? "border-primary/50 bg-primary/5" : on ? "border-hot/50" : "border-border opacity-60"}`}>
        <span className="relative grid size-9 shrink-0 place-items-center">
          {on && !ok && <span aria-hidden className="strategy-pulse absolute inset-0 rounded-full" />}
          <TokenIcon symbol={id === "btc" ? "BTC" : "TRUMP"} size={30} />
          {ok && <span aria-hidden className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={10} strokeWidth={3} /></span>}
        </span>
        <span className="min-w-0"><span className="block truncate text-xs font-semibold">{id === "btc" ? "Bitcoin" : "TRUMP"}</span><span className="block truncate text-[11px] text-muted-foreground">{t(ok ? "Confirmado" : on ? "En proceso" : "En espera")}</span></span>
      </div>;
    })}</div>
    <p key={p.text} className="balance-step text-center text-sm font-medium">{t(p.text)}</p>
    <p className="text-center text-[11px] text-muted-foreground">{t("Puede tardar unos minutos según la congestión de la red.")}</p>
  </section>;
}
