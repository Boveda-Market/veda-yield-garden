import { SyncBar } from "@/components/ui/sync-bar";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueries } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDownToLine, ExternalLink, Plus, Repeat, Sprout } from "lucide-react";
import { useT } from "@/lib/i18n";
import { fetchPoolStats, vaultTokenPrice } from "@/lib/pool-stats";
import { coinLabel } from "@/lib/coin-label";
import { poolYieldOptions } from "@/lib/pool-yield";
import { estimateUsd, formatUsd } from "@/lib/position-value";
import { earningRatePerMs } from "@/lib/live-earnings";
import { VAULTS } from "@/lib/vaults";
import { isDlmmVault, isOperableVault, type ChainPosition, type OperableVault } from "@/lib/solana-data";
import { Button } from "@/components/ui/button";
import { TokenIcon, hasTokenLogo } from "@/components/token-icon";
import { LiveEarnings } from "@/components/live-earnings";
import { HarvestDialog } from "@/components/harvest-dialog";
import { WithdrawalSimulation } from "@/components/withdrawal-simulation";
import { MultiCloseSheet } from "@/components/multi-close-sheet";
import { DepositSimulation } from "@/components/deposit-simulation";
import { PoweredBy } from "@/components/powered-by";
import { RebalanceButton } from "@/components/rebalance-button";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useRealWallet } from "@/hooks/use-real-wallet";
import { useStrategyPairs } from "@/hooks/use-strategy-pairs";
import { pairedAddresses } from "@/lib/strategy-pairs";
import { canHarvest } from "@/lib/harvest";
import { vaultSkin, DctySkyline, TrumpFlag, VaultTitle } from "@/components/vault-skin";

type Supported = OperableVault;
const supported = isOperableVault;

/** Shared cached read of the wallet's open vault positions (same cache as every wallet screen). */
import { useAutopilot } from "@/components/autopilot-toggle";
import { showManualCompound } from "@/lib/autopilot";
export function useWalletVaults(wallet: string) {
  return useRealWallet(wallet);
}

/** Urgent out-of-range notice for Mi Billetera; a ?rebalance=<position> link (bell, Telegram) opens its sheet directly. */
export function WalletRangeBanner({ wallet }: { wallet: string }) {
  const query = useWalletVaults(wallet);
  const positions: ChainPosition[] = query.data?.success ? query.data.data.positions : [];
  const target = (useSearch({ strict: false }) as { rebalance?: string }).rebalance ?? null;
  const navigate = useNavigate();
  const [openFor, setOpenFor] = useState<string | null>(null);
  useEffect(() => {
    if (!target || !positions.some((p) => p.address === target)) return;
    setOpenFor(target);
    void navigate({ to: "/wallet", search: {}, replace: true });
  }, [target, positions, navigate]);
  const p = openFor ? positions.find((x) => x.address === openFor) : undefined;
  return p ? <RebalanceButton position={p} autoOpen className="hidden" /> : null;
}

/** Compact open-vault cards for Mi Billetera; renders nothing without open positions. */
export function WalletPositions({ wallet, only, bare }: { wallet: string; only?: string; bare?: boolean }) {
  const t = useT();
  const manualCompound = showManualCompound(useAutopilot().status?.failures);
  const query = useWalletVaults(wallet);
  const all: ChainPosition[] = query.data?.success ? query.data.data.positions : [];
  const positions = only ? all.filter((p) => p.vaultId === only) : all;
  const paired = pairedAddresses(useStrategyPairs(wallet, all));
  const pools = positions.map((p) => VAULTS.find((v) => v.id === p.vaultId)?.pool ?? null);
  const stats = useQueries({ queries: pools.map((pool) => ({ queryKey: ["dexscreener-pool-stats", pool], queryFn: ({ signal }: { signal: AbortSignal }) => fetchPoolStats(pool as string, signal), enabled: Boolean(pool), staleTime: 60_000, retry: 1 })) });
  const yields = useQueries({ queries: pools.map((pool) => ({ ...poolYieldOptions(pool ?? ""), enabled: Boolean(pool) })) });
  const since = useMemo(() => Date.now(), [positions.length]);
  const [harvest, setHarvest] = useState<{ position: string; vaultId: Supported; compound?: boolean } | null>(null);
  const [exit, setExit] = useState<{ position: string; vaultId: Supported } | null>(null);
  const [addTo, setAddTo] = useState<{ position: string; vaultId: Supported } | null>(null);
  const [multi, setMulti] = useState(false);
  const closable = positions.filter((p) => supported(p.vaultId) && !p.locked && !paired.has(p.address)).map((p) => ({ position: p.address, vaultId: p.vaultId as Supported }));
  if (positions.length === 0) return null;
  const addVault = addTo ? VAULTS.find((v) => v.id === addTo.vaultId) : undefined;
  return <section aria-label={t("Tus posiciones abiertas")} className={bare ? "" : "rounded-2xl border border-border bg-card p-4"}>
    {!bare && <div className="flex items-center justify-between gap-2"><h3 className="font-display text-base font-semibold">{t("Tus posiciones abiertas")} · {positions.length}</h3><Link to="/portfolio" className="text-xs font-medium text-primary">{t("Ver en portafolio")}</Link></div>}
    {closable.length >= 2 && <Button variant="outline" size="sm" className={bare ? "mb-3 w-full" : "mt-3 w-full"} onClick={() => setMulti(true)}><ArrowDownToLine size={14} />{t("Cerrar varias")}</Button>}
    <ul className={bare ? "space-y-3" : "mt-3 space-y-3"}>{positions.map((p, i) => {
      const s = stats[i]?.data;
      const price = vaultTokenPrice(s, p.vaultId);
      const value = estimateUsd(p.tokenAmount, p.usdcAmount, price);
      const fees = estimateUsd(p.feeTokenAmount, p.feeUsdcAmount, price);
      const apr = yields[i]?.data?.apr ?? null;
      const v = VAULTS.find((x) => x.id === p.vaultId);
      const ok = supported(p.vaultId);
      const hot = Boolean(v?.badge);
      return <li key={p.address} className={hot ? `hot-ring rounded-xl p-[2px] shadow-[var(--shadow-hot)] ${vaultSkin(p.vaultId)}` : "rounded-xl border border-border bg-background/40 p-3"}><div className={hot ? "relative overflow-hidden rounded-[calc(0.75rem-2px)] bg-card p-3" : ""}>{hot && <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden>{p.vaultId === "dcty" ? <DctySkyline /> : p.vaultId === "trump" ? <TrumpFlag /> : null}</div>}<div className="relative">
        <div className="flex items-center gap-2">{hasTokenLogo(p.symbol) && <TokenIcon symbol={p.symbol} size={28} />}<div className="min-w-0 flex-1">{hot && v ? <VaultTitle vault={v} className="h-6" /> : <p className="truncate text-sm font-semibold">{v ? t(v.name) : `${coinLabel(p.symbol, p.symbol)}/USDC`}</p>}{p.locked && <p className="text-xs text-muted-foreground">{t("Con liquidez bloqueada")}</p>}<div className="mt-0.5 flex items-center gap-0.5"><PoweredBy brand="meteora" className="!justify-start" /><Button asChild size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-foreground" aria-label={t("Ver en el explorador")} title={t("Ver en el explorador")}><a href={`https://solscan.io/account/${p.address}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /></a></Button></div></div></div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-muted/50 p-2"><dt className="text-muted-foreground">{t("Valor")}</dt><dd className="mt-0.5 font-display text-sm font-semibold tabular-nums">{value === null ? "—" : `≈ ${formatUsd(value)}`}</dd></div>
          <div className="rounded-lg bg-muted/50 p-2"><dt className="text-muted-foreground">{t("Rendimiento")}</dt><dd className="mt-0.5 font-display text-sm font-semibold tabular-nums text-primary">{apr === null ? "—" : `${apr.toFixed(1)}% APR`}</dd></div>
          <div className="rounded-lg bg-muted/50 p-2"><dt className="text-muted-foreground">{t("PNL")}</dt><dd className="mt-0.5 font-display text-sm font-semibold tabular-nums text-primary">{fees === null ? <span className="animate-pulse">…</span> : `+${formatUsd(fees)}`}</dd></div>
        </dl>
        {fees === null && <SyncBar className="mt-3" />}
        {fees !== null && <LiveEarnings base={fees} ratePerMs={p.locked ? 0 : earningRatePerMs(value, apr)} since={since} label={t("Ganancias por cosechar · estimado en vivo")} />}
        {ok ? <>{manualCompound && <Button variant="outline" className="cta-attn mt-3 h-14 w-full rounded-xl border-2 border-primary disabled:animate-none bg-primary/15 text-base font-extrabold text-primary shadow-md hover:bg-primary/25 disabled:border-border disabled:bg-muted disabled:text-muted-foreground" disabled={p.outOfRange || !canHarvest(fees)} onClick={() => setHarvest({ position: p.address, vaultId: p.vaultId as Supported, compound: true })}><span className="cta-wiggle"><Repeat size={18} strokeWidth={2.5} /></span>{t("Sumar ganancias a la bóveda")}</Button>}<Button className="mt-2 w-full" disabled={!canHarvest(fees)} onClick={() => setHarvest({ position: p.address, vaultId: p.vaultId as Supported })}><Sprout size={16} />{t("Cosechar dólares")}</Button>
          {paired.has(p.address) ? <p className="mt-2 rounded-lg bg-primary/10 p-2 text-xs font-semibold text-primary">{t("Parte de tu estrategia Bitcoin + TRUMP. Se maneja desde su tarjeta en Mi Portafolio.")}</p> : <div className="mt-2 grid grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={() => setAddTo({ position: p.address, vaultId: p.vaultId as Supported })}><Plus size={14} />{t("Depositar")}</Button>
            <Button size="sm" variant="outline" disabled={p.locked} onClick={() => setExit({ position: p.address, vaultId: p.vaultId as Supported })}><ArrowDownToLine size={14} />{t("Cerrar")}</Button>
          </div>}</> : <p className="mt-2 text-xs text-muted-foreground">{t("Cosechas y retiros todavía no disponibles para esta posición.")}</p>}

      </div></div></li>;
    })}</ul>
    {!bare && <p className="mt-3 text-[11px] leading-4 text-muted-foreground">{t("PNL = ganancias por cosechar, estimadas al precio actual. APR estimado con las últimas 24h.")}</p>}
    {harvest && <HarvestDialog wallet={wallet} position={harvest.position} vaultId={harvest.vaultId} compound={harvest.compound} onClose={() => { setHarvest(null); void query.refetch(); }} />}
    {exit && <WithdrawalSimulation wallet={wallet} {...exit} onClose={() => { setExit(null); void query.refetch(); }} />}
    {multi && <MultiCloseSheet wallet={wallet} positions={closable} onClose={() => { setMulti(false); void query.refetch(); }} />}
    {addVault && addTo && <DepositSimulation key={addTo.position} vault={addVault} wallet={wallet} position={addTo.position} onClose={() => { setAddTo(null); void query.refetch(); }} />}
  </section>;
}
