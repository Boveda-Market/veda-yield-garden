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
  const q = useQueries({ queries: pools.map((pool) => ({ queryKey: ["pool-range", pool, "1m"], queryFn: ({ signal }: { signal: AbortSignal }) => fetchRangeCandles(pool, "1m", signal), enabled: !!pool, staleTime: 60_000, refetchInterval: 60_000, retry: 1 })) });
  const cutoff = Date.now() - 5 * 3_600_000;
  const series = strategyMarketIndex((q[0]?.data ?? []).filter((c) => c.t >= cutoff), (q[1]?.data ?? []).filter((c) => c.t >= cutoff));
  const first = series[0], last = series[series.length - 1];
  const pct = last ? last.v - 100 : null;
  const up = (pct ?? 0) >= 0;
  const min = Math.min(...series.map((p) => p.v)), max = Math.max(...series.map((p) => p.v));
  const span = Math.max(max - min, 0.1);
  const xy = first && last ? series.map((p) => ({ x: 5 + (p.t - first.t) / Math.max(last.t - first.t, 1) * 370, y: 100 - (p.v - min) / span * 90 })) : [];
  const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const end = xy[xy.length - 1];
  const live = !!last && Date.now() - last.t >= 0 && Date.now() - last.t < 2 * 60_000 && q.every((x) => x.isSuccess && !x.isError);
  const time = (stamp: number) => new Date(stamp).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const color = up ? "var(--primary)" : "var(--destructive)";
  return <div data-sofia="market" className="min-w-0 py-2">
    <div className="flex items-start justify-between gap-3"><p className="text-xs font-semibold">{t("Mercado Bitcoin + TRUMP")}<span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">{t("Índice 50/50 · base 100 · últimas 5 horas · datos de 1 minuto")}</span></p><p className={`shrink-0 text-sm font-bold tabular-nums ${up ? "text-primary" : "text-destructive"}`}>{pct == null ? "—" : `${up ? "+" : ""}${pct.toFixed(2)}%`}</p></div>
    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${live ? "animate-pulse bg-primary motion-reduce:animate-none" : "bg-muted-foreground"}`} />{live ? t("En vivo · consulta cada minuto") : last ? `${t("Último dato")} · ${time(last.t)}` : t("Esperando datos del mercado")}</div>
    {series.length > 1 ? <>
      <div className="relative mt-2 pl-9"><div className="absolute inset-y-0 left-0 flex w-8 flex-col justify-between py-1 text-[9px] tabular-nums text-muted-foreground"><span>{max.toFixed(2)}</span><span>{min.toFixed(2)}</span></div><svg viewBox="0 0 380 110" preserveAspectRatio="none" role="img" aria-label={t("Índice de mercado Bitcoin y TRUMP, no rendimiento personal")} className="h-24 w-full"><defs><linearGradient id={`strategy-${gid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs><path d="M0,10 H380 M0,100 H380" stroke="var(--border)" strokeDasharray="3 5" fill="none" /><path d={`${line} L375,110 L5,110 Z`} fill={`url(#strategy-${gid})`} /><path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />{end && <><circle cx={end.x} cy={end.y} r="7" fill={color} opacity="0.2" className={live ? "animate-pulse motion-reduce:animate-none" : ""} /><circle cx={end.x} cy={end.y} r="3" fill={color} /></>}</svg></div>
      <div className="mb-1 flex justify-between pl-9 text-[9px] tabular-nums text-muted-foreground"><span>{first ? time(first.t) : ""}</span><span>{last ? time(last.t) : ""}</span></div>
    </> : <p role="status" className="flex h-24 items-center justify-center text-xs text-muted-foreground">{t(q.some((x) => x.isPending || x.isFetching) ? "Cargando gráfica…" : "No disponible por ahora")}</p>}
    <p className="mb-1 text-[11px] font-medium">{t("El mercado se mueve. Los intereses dependen de los intercambios en cada bóveda, no de cada subida o bajada.")}</p>
    <p className="text-[10px] leading-4 text-muted-foreground">{t("Referencia del precio de los activos. No representa tu saldo ni los intereses de las bóvedas.")}</p>
  </div>;
}
