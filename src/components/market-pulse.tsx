import { useQueries } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { findVault } from "@/lib/vaults";
import { fetchPoolStats, vaultTokenPrice } from "@/lib/pool-stats";
import { formatCoinPrice } from "@/lib/format-price";
import { TokenIcon } from "@/components/token-icon";

const NAMES: Record<string, { name: string; symbol: string }> = { btc: { name: "Bitcoin", symbol: "BTC" }, trump: { name: "Trump Coin", symbol: "TRUMP" }, gta6: { name: "GTA6 Coin", symbol: "GTA6" }, nvda: { name: "NVIDIA", symbol: "NVDAx" } };
const usd = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${(v / 1e3).toFixed(1)}k` : `$${Math.round(v)}`);

function Pill({ label, v }: { label: string; v: number | null }) {
  if (v == null || !Number.isFinite(v)) return <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{label} —</span>;
  const up = v >= 0;
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{label} {up ? "▲ +" : "▼ "}{v.toFixed(1)}%</span>;
}

/** Market pulse without charts: current price, 1h/6h/24h change and today's activity from the shared DexScreener cache. */
export function MarketPulse({ vaults, title }: { vaults: string[]; title?: string }) {
  const t = useT();
  const { lang } = useI18n();
  const list = vaults.map((id) => ({ id, pool: findVault(id)?.pool ?? "" }));
  const q = useQueries({ queries: list.map(({ pool }) => ({ queryKey: ["dexscreener-pool-stats", pool], queryFn: ({ signal }: { signal: AbortSignal }) => fetchPoolStats(pool, signal), enabled: Boolean(pool), staleTime: 60_000, refetchInterval: 60_000, retry: 1 })) });
  return <div data-testid="market-pulse" data-sofia="market" className="min-w-0 py-2">
    <p className="flex items-center gap-1.5 text-xs font-semibold"><Activity size={13} className="text-primary" aria-hidden />{title ?? t("Pulso del mercado")}</p>
    <div className="mt-2 space-y-2">
      {list.map(({ id }, i) => {
        const s = q[i]?.data;
        const meta = NAMES[id] ?? { name: id, symbol: id.toUpperCase() };
        const price = vaultTokenPrice(s, id);
        const tx = s?.transactions24h;
        if (id === "btc") return <div key={id} className="vault-btc relative overflow-hidden rounded-2xl border border-hot/45 bg-card p-4 shadow-[var(--shadow-hot)]">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-hot/10 blur-2xl" />
          <div className="relative">
            <div className="flex min-w-0 items-center gap-2.5"><TokenIcon symbol="BTC" size={32} /><div className="min-w-0"><p className="font-display text-lg font-bold leading-tight">cbBTC</p><p className="text-xs text-muted-foreground">{lang === "en" ? "Coinbase Bitcoin" : "Bitcoin de Coinbase"}</p></div></div>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{lang === "en" ? "cbBTC market price" : "Precio de mercado de cbBTC"}</p>
            <p className="mt-1 font-display text-3xl font-black tracking-tight tabular-nums text-foreground">{price != null ? formatCoinPrice(price) : q[i]?.isPending ? "…" : "—"}</p>
            <div className="mt-3">
              {s?.change24h != null && Number.isFinite(s.change24h) ? <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums ${s.change24h >= 0 ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}><span>{s.change24h >= 0 ? "▲ +" : "▼ "}{s.change24h.toFixed(2)}%</span><span className="text-xs font-semibold">24 h</span></span> : <span className="inline-flex rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">24 h · {q[i]?.isPending ? (lang === "en" ? "Loading…" : "Cargando…") : (lang === "en" ? "Unavailable" : "No disponible")}</span>}
            </div>
            {(s?.volume24h != null || tx != null) && <p className="mt-3 text-[11px] leading-5 tabular-nums text-muted-foreground">{t("Hoy")}: {s?.volume24h != null ? `${usd(s.volume24h)} ${t("movidos")}` : ""}{s?.volume24h != null && tx != null ? " · " : ""}{tx != null ? `${tx.toLocaleString("en-US")} ${t("intercambios")}` : ""}</p>}
          </div>
        </div>;
        return <div key={id} className="rounded-2xl border border-border bg-background/60 p-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <span className="flex min-w-0 items-center gap-2"><TokenIcon symbol={meta.symbol} size={24} /><span className="truncate text-sm font-bold">{meta.name}</span></span>
            <span className="shrink-0 font-display text-sm font-extrabold tabular-nums">{price != null ? formatCoinPrice(price) : q[i]?.isPending ? "…" : "—"}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5"><Pill label="1 h" v={s?.change1h ?? null} /><Pill label="6 h" v={s?.change6h ?? null} /><Pill label="24 h" v={s?.change24h ?? null} /></div>
          {(s?.volume24h != null || tx != null) && <p className="mt-2 text-[11px] tabular-nums text-muted-foreground">{t("Hoy")}: {s?.volume24h != null ? `${usd(s.volume24h)} ${t("movidos")}` : ""}{s?.volume24h != null && tx != null ? " · " : ""}{tx != null ? `${tx.toLocaleString("en-US")} ${t("intercambios")}` : ""}</p>}
        </div>;
      })}
    </div>
    <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{""}</p>
  </div>;
}
