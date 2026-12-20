import { type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useT } from "@/lib/i18n";
import { BitcoinBlocks, DctySkyline, NvdaCircuit, TrumpFlag, VaultTitle, vaultSkin } from "@/components/vault-skin";
import { poolYieldOptions } from "@/lib/pool-yield";
import { fetchPoolStats } from "@/lib/pool-stats";
import { marketPulse, type Pulse } from "@/lib/market-pulse";
import { poolDiscoveryOptions } from "@/lib/pool-metrics";
import { bitcoinStatsOptions } from "@/lib/bitcoin-stats";
import { isPilotVaultCard, type Vault } from "@/lib/vaults";
import { Button } from "@/components/ui/button";

const num = (v: number | null | undefined) => v == null ? "—" : v.toLocaleString("es-MX", { maximumFractionDigits: 0 });
const usd = (v: number | null | undefined) => v == null ? "—" : `$${v.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;
/** Meteora's change vs. the previous 24 h, compact for the card: ▲192% / ▼13%. */
function CardChange({ change }: { change: number | null | undefined }) {
  if (change == null || !Number.isFinite(change)) return null;
  const up = change >= 0;
  return <span className={`block text-[9px] font-bold leading-tight tabular-nums ${up ? "text-hot-buy" : "text-hot-sell"}`}>{up ? "▲" : "▼"}{Math.abs(change).toLocaleString("en-US", { maximumFractionDigits: Math.abs(change) < 10 ? 1 : 0 })}%</span>;
}

/** Vice-City-style sunset sky (sun with horizon stripes, no palms; original art, no game logos). */
export function Sunset() {
  return <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="xMaxYMax meet" className="pointer-events-none absolute inset-0 h-full w-full text-hot-surface">
    <defs>
      <linearGradient id="hot-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="oklch(0.93 0.14 90)" /><stop offset="1" stopColor="var(--hot)" /></linearGradient>
      <mask id="hot-sun-cut"><rect width="400" height="100" fill="white" />{[62, 72, 80, 87, 93].map((y, i) => <rect key={y} y={y} width="400" height={2 + i * 0.8} fill="black" />)}</mask>
    </defs>
    <circle cx="300" cy="100" r="62" fill="url(#hot-sun)" mask="url(#hot-sun-cut)" />
  </svg>;
}

/** Sunset banner with the GTA-style title, shared by the vault card and the active portfolio card. */
export function HotBanner({ vault, children, className = "" }: { vault: Vault; children?: ReactNode; className?: string }) {
  return <div className={`relative flex items-center justify-between gap-3 overflow-hidden bg-[image:var(--gradient-hot)] px-2.5 py-2 text-hot-foreground sm:px-4 sm:py-3 ${vaultSkin(vault.id)} ${className}`}>
    {vault.id === "dcty" ? <DctySkyline /> : vault.id === "trump" ? <TrumpFlag /> : vault.id === "btc" ? <BitcoinBlocks /> : vault.id === "nvda" ? <NvdaCircuit /> : <Sunset />}
    <h3 className="relative min-w-0"><VaultTitle vault={vault} className={vault.id === "trump" ? "h-9 sm:h-11" : "h-6 sm:h-9"} /></h3>
    {children && <div className="relative flex shrink-0 flex-col items-end gap-1">{children}</div>}
  </div>;
}

/** Compact neon "Sé la casa" card for high-octane range vaults: same footprint as a normal vault, live numbers first. */
export function HotVaultCard({ vault, owned, ownedLink, hasPosition, depositDisabled, onDeposit, onDetails, startLabel }: {
  vault: Vault; owned: ReactNode; ownedLink: ReactNode; hasPosition: boolean; depositDisabled: boolean; onDeposit: () => void; onDetails: () => void; startLabel?: string;
}) {
  const t = useT();
  const y = useQuery(poolYieldOptions(vault.pool));
  // Same cache key as PoolYield / pool details, so DexScreener is queried once.
  const s = useQuery({ queryKey: ["dexscreener-pool-stats", vault.pool], queryFn: ({ signal }) => fetchPoolStats(vault.pool, signal), staleTime: 60_000, refetchInterval: 60_000, retry: 1 });
  const live = useQuery(poolDiscoveryOptions(vault.pool)).data?.pulse ?? null;
  // The Bitcoin card counts the whole Bitcoin network, not just Coinbase's cbBTC wallets.
  const btcNet = useQuery({ ...bitcoinStatsOptions(), enabled: vault.id === "btc" }).data;
  const apr = y.data?.apr;
  const buys = s.data?.buys24h ?? null, sells = s.data?.sells24h ?? null;
  const total = buys != null && sells != null ? buys + sells : null;
  const pulse = marketPulse(s.data);
  const steps = [["💵", "Depositas"], ["⚡", "Piloto automático"], ["📈", "Ganancias automáticas"]] as const;
  return <article className={`hot-ring rounded-2xl p-[2px] shadow-[var(--shadow-hot)] ${vaultSkin(vault.id)}`}>
    <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[calc(1rem-2px)] bg-[image:var(--gradient-hot-surface)] text-hot-foreground">
      <HotBanner vault={vault} className="py-3">
        <span className="flex items-center gap-1 rounded-full bg-hot-surface/70 px-2 py-0.5 text-[10px] font-bold uppercase"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live shadow-[0_0_6px_var(--live)] motion-reduce:animate-none" />{t("En vivo")}</span>
      </HotBanner>
      <div className="flex flex-1 flex-col p-2 sm:p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-hot-muted"><PulseChip pulse={pulse} /></p>
        <div data-sofia="vault-stats" data-sofia-link="apr" className="flex flex-wrap items-baseline gap-x-2">
          <p key={apr ?? "x"} className="animate-count-pop bg-[image:var(--gradient-hot)] bg-clip-text font-display text-4xl font-black leading-tight text-transparent tabular-nums">{apr == null ? "—" : `${apr.toLocaleString("es-MX", { maximumFractionDigits: 0 })}%`}</p>
          <p className="text-[10px] font-medium leading-tight text-hot-muted sm:text-[11px]">{y.isPending ? t("Consultando el pool…") : t("APR estimado · intereses 24 h")}</p>
        </div>
        <dl className="mt-2 grid grid-cols-3 gap-1.5">
          {([[t("Intereses hoy"), usd(y.data?.fees24h), live?.feesChange], [t("Intercambios hoy"), num(live?.swaps ?? total), live?.swapsChange], [t("Holders"), num(vault.id === "btc" ? btcNet?.holders ?? null : y.data?.holders), null]] as const).map(([k, v, c]) => <div key={k} className="rounded-lg bg-hot-surface/60 px-2 py-1.5">
            <dt className="truncate text-[9px] font-semibold uppercase tracking-wide text-hot-muted">{k}</dt>
            <dd className="font-display text-sm font-bold tabular-nums">{v}<CardChange change={c} /></dd>
          </div>)}
        </dl>
        {buys != null && sells != null && total! > 0 && <div className="mt-2 rounded-lg border border-hot-foreground/15 bg-hot-surface/60 px-2 py-1.5">
          <p className="animate-pulse text-[10px] font-black uppercase tracking-wide text-hot-foreground motion-reduce:animate-none">{t("Pulso del mercado")}</p>
          <div className="mt-0.5 flex justify-between text-[11px] font-bold tabular-nums"><span className="text-hot-buy">{t("Compras")} {Math.round(buys / total! * 100)}%</span><span className="text-hot-sell">{Math.round(sells / total! * 100)}% {t("Ventas")}</span></div>
          <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-hot-foreground/10"><div className="bg-hot-buy transition-all" style={{ width: `${buys / total! * 100}%` }} /><div className="flex-1 bg-hot-sell" /></div>
        </div>}
        <TokenLinks vault={vault} />
        {isPilotVaultCard(vault.id) && <p data-pilot-notice="" className="mt-2 rounded-lg border border-hot/50 bg-hot/10 px-2 py-1.5 text-[11px] font-semibold leading-snug text-hot-foreground">🎁 {t("Bóveda exclusiva: por ahora solo se abre con una tarjeta de regalo. El emisor de la moneda puede pausarla o congelarla.")}</p>}
        <p className="mt-1.5 text-[10px] leading-snug text-hot-muted">{t("El valor de tu posición cambia con las compras y ventas rápidas del mercado.")}</p>
        {!hasPosition && <ol className="mt-3 hidden flex-wrap gap-1.5">{steps.map(([icon, label]) => <li key={label} className="flex items-center gap-1 rounded-full bg-hot-surface/60 px-2.5 py-1 text-[11px] font-bold">{icon} {t(label)}</li>)}</ol>}
        {ownedLink}
        {owned}
        <div className="mt-auto grid grid-cols-1 gap-1.5 pt-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-2 sm:pt-3">
          <Button variant="outline" type="button" onClick={onDetails} className="order-2 h-11 rounded-xl border sm:order-none border-hot-foreground/25 bg-hot-foreground/10 px-2 text-xs font-semibold transition sm:px-3 sm:text-sm hover:bg-hot-foreground/20">{t("Detalles de la bóveda")}</Button>
          <Button data-sofia="vault-deposit" type="button" disabled={depositDisabled} onClick={onDeposit} className={`hot-cta flex min-h-11 h-auto min-w-0 whitespace-normal py-2 leading-tight items-center justify-center gap-1 rounded-xl font-display text-sm sm:gap-2 sm:text-base font-black text-hot-surface shadow-[var(--shadow-hot)] transition active:scale-95 disabled:opacity-70 ${startLabel && !hasPosition ? "cta-attn ring-2 ring-sofia-glow/60" : ""}`}>{startLabel && !hasPosition ? startLabel : hasPosition ? <><Plus size={18} strokeWidth={3} />{t("Depositar más")}</> : t("Depositar")}</Button>
        </div>
      </div>
    </div>
  </article>;
}

function PulseChip({ pulse }: { pulse: Pulse | null }) {
  const t = useT();
  const [label, cls] = pulse === "bull" ? ["🚀 Bull Run", "border-hot-buy/60 bg-hot-buy/15 text-hot-buy"] : pulse === "moderate" ? ["⚖️ Moderado", "border-hot-foreground/25 bg-hot-surface/60"] : pulse === "volatile" ? ["⚠️ Alta volatilidad", "border-hot-sell/60 bg-hot-sell/15 text-hot-sell"] : ["Alto riesgo", "border-hot-foreground/15 bg-hot-surface/50"];
  return <span className={`rounded-full border px-1.5 py-px text-[10px] font-bold ${cls}`}>{t(label)}</span>;
}

/** Official website link for the vault token; opens in a new tab. */
export function TokenLinks({ vault }: { vault: Vault }) {
  const t = useT();
  const l = vault.links;
  if (!l) return null;
  const pill = "flex h-9 items-center justify-center gap-1.5 rounded-xl border border-hot-foreground/30 bg-hot-surface/80 px-2 text-xs font-extrabold shadow-sm transition hover:border-hot-foreground/60 hover:bg-hot-surface active:scale-95";
  return <div className="mt-2">
    <a href={l.web} target="_blank" rel="noopener noreferrer" className={`${pill} w-full`}><span aria-hidden>🌐</span><span className="truncate">{t("Ver página web")}</span><span aria-hidden className="opacity-70">↗</span></a>
  </div>;
}
