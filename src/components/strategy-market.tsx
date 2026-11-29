import { useId } from "react";
import { useQueries } from "@tanstack/react-query";
import { useT } from "@/lib/i18n";
import { VAULTS } from "@/lib/vaults";
import { fetchRangeCandles } from "@/lib/pool-candles";
import { STRATEGY_VAULTS, strategyMarketIndex } from "@/lib/strategies";

/** Market reference only: LP fees, ranges and cash flows do not enter this index. */
export function StrategyMarket() {
  const t = useT();
  const gid = useId().replace(/:/g, "");
  const pools = STRATEGY_VAULTS.map((id) => VAULTS.find((v) => v.id === id)?.pool ?? "");
  const q = useQueries({ queries: pools.map((pool) => ({ queryKey: ["pool-range", pool, "1h"], queryFn: ({ signal }: { signal: AbortSignal }) => fetchRangeCandles(pool, "1h", signal), enabled: !!pool, staleTime: 5 * 60_000, refetchInterval: 5 * 60_000, retry: 1 })) });
  const cutoff = Date.now() - 7 * 86_400_000;
  const series = strategyMarketIndex((q[0]?.data ?? []).filter((c) => c.t >= cutoff), (q[1]?.data ?? []).filter((c) => c.t >= cutoff));
  const first = series[0], last = series[series.length - 1];
  const pct = last ? last.v - 100 : null;
  const up = (pct ?? 0) >= 0;
  const min = Math.min(...series.map((p) => p.v)), max = Math.max(...series.map((p) => p.v));
  const span = Math.max(max - min, 0.1);
  const xy = first && last ? series.map((p) => ({ x: (p.t - first.t) / Math.max(last.t - first.t, 1) * 380, y: 100 - (p.v - min) / span * 90 })) : [];
  const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const color = up ? "var(--primary)" : "var(--destructive)";
  return <div data-sofia="market" className="min-w-0 py-2">
    <div className="flex items-start justify-between gap-3"><p className="text-xs font-semibold">{t("Mercado Bitcoin + TRUMP")}<span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">{t("Índice 50/50 · base 100 · últimos 7 días")}</span></p><p className={`shrink-0 text-sm font-bold tabular-nums ${up ? "text-primary" : "text-destructive"}`}>{pct == null ? "—" : `${up ? "+" : ""}${pct.toFixed(2)}%`}</p></div>
    {series.length > 1 ? <svg viewBox="0 0 380 110" preserveAspectRatio="none" role="img" aria-label={t("Índice de mercado Bitcoin y TRUMP, no rendimiento personal")} className="mt-2 h-24 w-full"><defs><linearGradient id={`strategy-${gid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs><path d={`${line} L380,110 L0,110 Z`} fill={`url(#strategy-${gid})`} /><path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg> : <p role="status" className="flex h-24 items-center justify-center text-xs text-muted-foreground">{t(q.some((x) => x.isPending || x.isFetching) ? "Cargando gráfica…" : "No disponible por ahora")}</p>}
    <p className="text-[10px] leading-4 text-muted-foreground">{t("Referencia del precio de los activos. No representa tu saldo ni los intereses de las bóvedas.")}</p>
  </div>;
}
