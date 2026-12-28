import { useT } from "@/lib/i18n";
import { PAPER_STATS_MIN_SHARPE, type PaperStats, type PaperStatsGroup } from "@/lib/predict-paper-stats";

const money = (micro: number) => `$${(Math.abs(micro) / 1e6).toFixed(2)}`;
const signed = (micro: number) => micro === 0 ? "$0.00" : `${micro < 0 ? "−" : "+"}${money(micro)}`;
const ratio = (v: number | null) => v === null ? "—" : `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
const percent = (v: number | null) => v === null ? "—" : `${(v * 100).toFixed(1)}%`;
const tone = (v: number | null, even: number) => v === null || v === even ? "text-foreground" : v > even ? "text-success" : "text-destructive";
const duration = (w: string) => w === "4h" ? "4 h" : w === "15m" ? "15 min" : w === "5m" ? "5 min" : w;

/** Yield and risk of the automatic pretend plays since the last budget reset; every figure is after estimated venue costs. */
export function PredictPaperStats({ stats }: { stats: { total: PaperStats; groups: PaperStatsGroup[] } }) {
  const t = useT();
  const s = stats.total;
  if (!s.plays) return null;
  const tiles: { label: string; value: string; note?: string; className?: string }[] = [
    { label: t("Eficiencia (Profit Factor)"), value: ratio(s.profitFactor), className: tone(s.profitFactor, 1), ...(s.profitFactor === null ? { note: t("Aún sin pérdidas") } : {}) },
    { label: t("Acierto (Win Rate)"), value: percent(s.winRate), note: t("{w} de {n} jugadas", { w: String(s.wins), n: String(s.plays) }) },
    { label: t("Peor caída (Max Drawdown)"), value: s.maxDrawdownMicro ? `−${money(s.maxDrawdownMicro)}` : "$0.00", className: s.maxDrawdownMicro ? "text-destructive" : "text-foreground" },
    { label: t("Estabilidad (Sharpe)"), value: ratio(s.sharpe), className: tone(s.sharpe, 0), ...(s.sharpe === null && s.plays < PAPER_STATS_MIN_SHARPE ? { note: t("Desde {n} jugadas", { n: String(PAPER_STATS_MIN_SHARPE) }) } : {}) },
    { label: t("Ganancia / pérdida promedio"), value: `${s.avgWinMicro === null ? "—" : signed(s.avgWinMicro)} / ${s.avgLossMicro === null ? "—" : signed(s.avgLossMicro)}` },
    { label: t("Llegaron al cierre"), value: t("{n} · {p} acertadas", { n: String(s.holds), p: percent(s.holds ? s.holdWins / s.holds : null) }) },
  ];
  return <section aria-label={t("Rendimiento y riesgo")} className="mt-3 rounded-xl border border-border p-3">
    <h4 className="text-sm font-semibold">{t("Rendimiento y riesgo")}</h4>
    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3">
      {tiles.map((x) => <div key={x.label} className="min-w-0">
        <dt className="text-[11px] font-semibold leading-snug text-muted-foreground">{x.label}</dt>
        <dd className={`font-display text-base font-bold tabular-nums ${x.className ?? "text-foreground"}`}>{x.value}</dd>
        {x.note && <dd className="text-[11px] tabular-nums text-muted-foreground">{x.note}</dd>}
      </div>)}
    </dl>
    <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t("Eficiencia: dólares ganados por cada dólar perdido; arriba de 1.00 la estrategia gana. Todo después de comisiones estimadas, desde el último reinicio del presupuesto. Sin dinero real.")}</p>
    {stats.groups.length > 0 && <details className="mt-2 border-t border-border pt-1">
      <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">{t("Por duración y estrategia")}</summary>
      <ul className="space-y-2">
        {stats.groups.map((g) => <li key={`${g.window}:${g.profile}`} className="rounded-lg bg-muted p-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
            <p className="min-w-0 truncate text-xs font-semibold">{duration(g.window)} · <span className="font-mono font-normal text-muted-foreground">{g.profile}</span></p>
            <p className={`shrink-0 font-display text-sm font-bold tabular-nums ${tone(g.netMicro, 0)}`}>{signed(g.netMicro)}</p>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold leading-snug tabular-nums text-muted-foreground">{[
            t("{n} jugadas", { n: String(g.plays) }), `Profit Factor ${ratio(g.profitFactor)}`, `${t("Acierto")} ${percent(g.winRate)}`,
            `${t("Caída")} ${g.maxDrawdownMicro ? `−${money(g.maxDrawdownMicro)}` : "$0.00"}`, `Sharpe ${ratio(g.sharpe)}`,
            `${t("Cierre")} ${g.holds} · ${percent(g.holds ? g.holdWins / g.holds : null)}`,
          ].join(" · ")}</p>
        </li>)}
      </ul>
    </details>}
  </section>;
}
