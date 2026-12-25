import { useWalletExtrasUsd } from "@/hooks/use-wallet-extras";
import { balanceTotalUsd } from "@/lib/wallet-holdings";
import { MAX_HISTORY_PAGES } from "@/lib/meteora-history";
import { AnimatedMoney } from "@/components/ui/animated-money";
import { earningRatePerMs } from "@/lib/live-earnings";
import { PiggyBank, PieChart, Sprout, TrendingUp, Trophy, Wallet } from "lucide-react";
import { useT } from "@/lib/i18n";
import type { ChainPosition } from "@/lib/solana-data";
import { useMeteoraHistory } from "@/hooks/use-meteora-history";
import { usePositionRows } from "@/hooks/use-position-rows";
import { MASK, useHideBalances } from "@/lib/preferences";
import { formatUsd } from "@/lib/position-value";
import { canHarvest } from "@/lib/harvest";
import { ALL_VAULTS } from "@/lib/vaults";
import { totalEarned } from "@/lib/total-earned";
import { sinceDeposit } from "@/lib/since-deposit";
import { Button } from "./ui/button";
import { MarketPulse } from "@/components/market-pulse";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { useEffect, useMemo } from "react";

const COLORS = ["bg-primary", "bg-chart-1", "bg-chart-2", "bg-chart-4", "bg-chart-3", "bg-chart-5"];

/** Visual performance board: capital split by vault/plays, weighted APR, pending, harvested PNL and in/out volume. */
export function PortfolioSummary({ wallet, cashUsd, solLamports, positions, positionsComplete, predictionsMicro, onHarvest, onHarvestAll, onInitialPendingChange }: { wallet: string | null; cashUsd?: number | null; solLamports?: bigint | undefined; positions: ChainPosition[]; positionsComplete: boolean; predictionsMicro: bigint | null; onHarvest: (p: ChainPosition) => void; onHarvestAll?: (ps: ChainPosition[]) => void; onInitialPendingChange?: (pending: boolean) => void }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const money = (n: number | null) => n === null ? "—" : hidden ? MASK : formatUsd(n);
  const history = useMeteoraHistory(wallet, true);
  // Same «Balance total» as Billetera: also counts the network reserve and other held coins.
  const held = useWalletExtrasUsd(wallet, solLamports);
  const { rows, totalFees, top } = usePositionRows(positions);
  const plays = predictionsMicro === null ? 0 : Number(predictionsMicro) / 1e6;
  const byVault = ALL_VAULTS.map((v) => {
    const mine = rows.filter((r) => r.p.vaultId === v.id);
    return { id: v.id, label: t(v.name), value: mine.reduce((s, r) => s + (r.value ?? 0), 0), apr: mine[0]?.apr ?? null };
  }).filter((x) => x.value > 0);
  const slices = [...byVault, ...(plays > 0 ? [{ id: "plays", label: t("Doble o Nada"), value: plays, apr: null }] : [])].sort((a, b) => b.value - a.value);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const vaultTotal = byVault.reduce((s, x) => s + x.value, 0);
  const aprWeighted = vaultTotal > 0 && byVault.every((x) => x.apr !== null) ? byVault.reduce((s, x) => s + x.value * (x.apr ?? 0), 0) / vaultTotal : null;
  const liveRate = rows.reduce((s, r) => s + (r.p.locked || r.p.outOfRange ? 0 : earningRatePerMs(r.value, r.apr)), 0);
  const anim = (n: number, rate = 0) => hidden ? MASK : <AnimatedMoney value={n} ratePerMs={rate} prefix={rate > 0 ? "$" : ""} format={rate > 0 ? undefined : formatUsd} />;
  const pnl = history.pnl ? Number(history.pnl.replace(/,/g, "")) : null;
  // «Desde que depositaste»: only with complete history, complete positions and every vault valued; otherwise unavailable.
  const valued = rows.every((r) => r.value != null);
  const sinceReady = history.complete && positionsComplete && valued && rows.every((r) => r.fees != null) && history.flows.length > 0;
  const worthMicro = BigInt(Math.round((vaultTotal + totalFees) * 1e6));
  const priceKey = JSON.stringify(history.poolPrices);
  // Replaying the whole history is the heaviest step of this screen: repeat it only when its inputs change.
  const since = useMemo(() => sinceReady ? sinceDeposit(history.flows, history.records, history.poolPrices, worthMicro) : null, [sinceReady, history.flows, history.records, priceKey, worthMicro]); // eslint-disable-line react-hooks/exhaustive-deps
  // «Intereses pagados» percent is over «Total depositado»; unavailable while that number is unavailable.
  const earned = totalEarned(pnl, totalFees, since ? Number(since.depositedMicro) / 1e6 : 0);
  const showSince = vaultTotal > 0 || history.flows.length > 0;
  const sinceLoading = !history.complete && (history.query.isFetching || history.query.hasNextPage) && history.pages.length < MAX_HISTORY_PAGES && !history.query.isError;
  // Readiness follows the rendered totals, not just the wallet request or lazy module.
  // Missing valuations stay unavailable; the veil deadline prevents a blocked screen.
  const initialPending = cashUsd == null || !positionsComplete || !valued || rows.some((r) => r.fees == null) || held.pending || history.query.isPending || sinceLoading || (history.ready && history.pnl == null && !history.query.isError);
  useEffect(() => { onInitialPendingChange?.(initialPending); }, [initialPending, onInitialPendingChange]);
  const tile = "rounded-2xl border border-border bg-card p-4";
  const label = "flex items-center gap-1.5 text-xs text-muted-foreground";
  const loading = history.query.isFetching ? t("Calculando…") : "—";

  return <section id="rendimiento" aria-label={t("Rendimiento de tu portafolio")} className="scroll-mt-20 pb-8 pt-3">
    <h2 className="flex items-center gap-2 font-display text-base font-semibold sm:text-lg"><TrendingUp size={18} className="text-primary" />{t("Mi rendimiento")}</h2>
    <MarketPulse vaults={byVault.map((v) => v.id)} />

    {showSince && <SinceDepositTile balance={cashUsd != null && Number.isFinite(cashUsd) && valued ? balanceTotalUsd({ cashUsd, heldUsd: held.total, vaultsUsd: vaultTotal, feesUsd: totalFees, playsUsd: plays }) : null} since={since} loading={sinceLoading} money={money} hidden={hidden} />}

    <div className={`${tile} mt-3`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className={label}><PieChart size={14} />{t("Capital trabajando")}</p><p className="mt-1 font-display text-3xl font-semibold tabular-nums">{total > 0 ? anim(total) : "—"}</p></div>
        {aprWeighted !== null && <div className="text-right"><p className="text-xs text-muted-foreground">{t("APR promedio")}</p><p className="font-display text-2xl font-bold tabular-nums text-primary">{aprWeighted.toFixed(1)}%</p></div>}
      </div>
      {total > 0 ? <>
        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={t("Distribución de tu capital")}>{slices.map((s, i) => <div key={s.id} className={`${COLORS[i % COLORS.length]} h-full`} style={{ width: `${(s.value / total) * 100}%` }} />)}</div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">{slices.map((s, i) => <li key={s.id} className="flex items-center justify-between gap-2 text-sm"><span className="flex min-w-0 items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${COLORS[i % COLORS.length]}`} /><span className="truncate">{s.label}</span></span><span className="shrink-0 tabular-nums"><strong>{((s.value / total) * 100).toFixed(0)}%</strong> <span className="text-muted-foreground">· {money(s.value)}</span>{s.apr !== null && <span className="ml-1 text-xs text-primary">{s.apr.toFixed(0)}% APR</span>}</span></li>)}</ul>
      </> : <p className="mt-3 text-sm text-muted-foreground">{t("Cuando tengas dinero en bóvedas o jugadas verás aquí cómo se reparte.")}</p>}
    </div>

    <div className={`${tile} mt-3`}>
      <p className={label}><Trophy size={14} />{t("Intereses pagados")}<HelpTip label={t("¿Qué son los intereses pagados?")}>{t("Intereses pagados = lo ya cobrado (al precio de hoy) + lo que tienes por cobrar. No incluye subidas o bajadas del precio de tu capital.")}</HelpTip></p>
      <p className="mt-1 flex flex-wrap items-baseline gap-2"><span className="font-display text-3xl font-semibold tabular-nums text-primary">{earned ? <>+{anim(earned.total, liveRate)}</> : loading}</span>{earned?.percent != null && !hidden && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold tabular-nums text-primary">+{earned.percent.toFixed(1)}%</span>}</p>
    </div>

    <div className="mt-3">
      <div className={tile}>
        <p className={label}><Sprout size={14} />{t("Por cosechar")}</p>
        <p className="mt-2 font-display text-xl font-semibold tabular-nums text-primary">{totalFees > 0 ? <>+{anim(totalFees, liveRate)}</> : money(0)}</p>
        {(() => { const pend = rows.filter((r) => !r.p.locked && typeof r.fees === "number" && r.fees > 0); const ready = pend.filter((r) => canHarvest(r.fees as number)); return ready.length > 1 && ready.length === pend.length && totalFees >= 20 && onHarvestAll ? <button type="button" className="loot-btn mt-2 w-full" onClick={() => onHarvestAll(ready.map((r) => r.p))}><Trophy size={15} aria-hidden="true" /><span>{t("Cobrar")}</span></button> : null; })() ?? (top && canHarvest(top.fees) ? <Button size="sm" className="mt-2 w-full" onClick={() => onHarvest(top.p)}>{t("Cosechar ahora")}</Button> : null)}
      </div>
    </div>
  </section>;
}

/** Total deposited (own money, fees excluded) vs. value today, with change in dollars and percent. */
function SinceDepositTile({ balance, since, loading, money, hidden }: { balance: number | null; since: ReturnType<typeof sinceDeposit>; loading: boolean; money: (n: number | null) => string; hidden: boolean }) {
  const t = useT();
  const deposited = since ? Number(since.depositedMicro) / 1e6 : null;
  const change = since ? Number(since.changeMicro) / 1e6 : null;
  const up = (change ?? 0) >= 0;
  const tone = up ? "text-primary" : "text-destructive";
  return <div className="mt-4 rounded-2xl border border-border bg-card p-4">
    {balance !== null && <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-border pb-3"><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Wallet size={14} />{t("Balance total")}</p><p className="font-display text-2xl font-semibold tabular-nums">{money(balance)}</p></div>}
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><PiggyBank size={14} />{t("Total depositado")}</p>
        <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{since ? money(Math.max(deposited ?? 0, 0)) : loading ? t("Calculando…") : "—"}</p></div>
      <div className="text-right"><p className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">{t("PNL estimado total")}<HelpTip label={t("¿Qué incluye el PNL estimado?")}>{t("Incluye el valor de tus bóvedas, los intereses pendientes y los ya retirados sin reinvertir, menos tu dinero depositado. Las monedas de movimientos anteriores se valoran al precio actual: no es un rendimiento neto exacto ni el cambio del mercado. No incluye tu saldo disponible ni Doble o Nada.")}</HelpTip></p>
        {since && change !== null ? <>
        <p className="flex items-baseline justify-end gap-2"><span className={`font-display text-2xl font-bold tabular-nums ${tone}`}>{hidden ? money(change) : `${up ? "+" : "−"}${money(Math.abs(change))}`}</span>
          {since.percent !== null && !hidden && <span className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${up ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`}>{up ? "+" : "−"}{Math.abs(since.percent).toFixed(2)}%</span>}</p></> : <p className="mt-1 font-display text-2xl font-semibold text-muted-foreground">{loading ? t("Calculando…") : "—"}</p>}</div>
    </div>
    {(!since || (deposited ?? 0) <= 0) && <p className="mt-2 text-xs leading-5 text-muted-foreground">{since
      ? (deposited ?? 0) <= 0 ? t("Ya recuperaste todo lo que depositaste.") : null
      : loading ? t("Revisando todos tus movimientos…") : <span className="inline-flex items-center gap-1.5">{t("No disponible por ahora")}<HelpTip label={t("¿Por qué no está disponible?")}>{t("Aún no podemos leer todo tu historial de movimientos.")}</HelpTip></span>}</p>}
  </div>;
}

/** Small «?» that keeps an explanation tucked away until tapped. */
function HelpTip({ label, children }: { label: string; children: React.ReactNode }) {
  return <Popover><PopoverTrigger asChild><button type="button" aria-label={label} className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold text-muted-foreground hover:text-foreground">?</button></PopoverTrigger>
    <PopoverContent className="w-72 space-y-1 text-xs leading-5 text-muted-foreground">{children}</PopoverContent></Popover>;
}
