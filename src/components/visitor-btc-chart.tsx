import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useT, useLocale } from "@/lib/i18n";
import { VAULTS } from "@/lib/vaults";
import { fetchRangeCandles } from "@/lib/pool-candles";
import { bitcoinStatsOptions } from "@/lib/bitcoin-stats";
import { formatCoinPrice } from "@/lib/format-price";
import { TokenIcon } from "@/components/token-icon";
import { MarketPulse } from "@/components/market-pulse";

const COINS = { btc: { name: "Bitcoin", symbol: "BTC" }, trump: { name: "Trump Coin", symbol: "TRUMP" }, gta6: { name: "GTA6 Coin", symbol: "GTA6" } } as const;
export type ChartCoin = keyof typeof COINS;

/** Mi Portafolio for visitors without an account: 7-day Bitcoin price (Bóveda Bitcoin pool, 1:1 with BTC) so the empty screen shows a live market. */
export function VisitorBtcChart({ coin = "btc", onOpen }: { coin?: ChartCoin; onOpen?: () => void } = {}) {
  const t = useT();
  const locale = useLocale();
  const BTC_POOL = VAULTS.find((v) => v.id === coin)?.pool ?? "";
  const { name, symbol } = COINS[coin];
  const gid = useId().replace(/:/g, "");
  const candles = useQuery({ queryKey: ["pool-range", BTC_POOL, "1h"], queryFn: () => fetchRangeCandles(BTC_POOL, "1h"), staleTime: 5 * 60_000, refetchInterval: 5 * 60_000, retry: 1, enabled: Boolean(BTC_POOL) });
  const btc = useQuery({ ...bitcoinStatsOptions(), enabled: coin === "btc" }).data;
  const pts = (candles.data ?? []).filter((c) => Number.isFinite(c.c) && c.c > 0);
  const live = pts.length >= 2;
  const first = pts[0]?.c ?? 0, last = pts[pts.length - 1]?.c ?? 0;
  const pct = live && first ? (last / first - 1) * 100 : null;
  const up = (pct ?? 0) >= 0;
  const W = 380, H = 150, T = 10, B = 140;
  const min = Math.min(...pts.map((p) => p.c)), max = Math.max(...pts.map((p) => p.c));
  const span = Math.max(max - min, last * 1e-4, 1e-9);
  const t0 = pts[0]?.t ?? 0, tSpan = Math.max((pts[pts.length - 1]?.t ?? 1) - t0, 1);
  const xy = pts.map((p) => ({ x: ((p.t - t0) / tSpan) * W, y: B - ((p.c - min) / span) * (B - T) }));
  const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const end = xy[xy.length - 1];
  const color = up ? "var(--success)" : "var(--destructive)";
  const cap = coin !== "btc" || btc?.marketCap == null ? null : btc.marketCap >= 1e12 ? `$${(btc.marketCap / 1e12).toLocaleString("es-MX", { maximumFractionDigits: 2 })} ${t("billones")}` : `$${Math.round(btc.marketCap / 1e9).toLocaleString("es-MX")} ${t("mil millones")}`;
  return <section aria-label={`${t("Gráfica de")} ${name}`} className="mt-2 rounded-3xl border border-border bg-card p-4" data-testid="visitor-btc-chart">
    <button type="button" onClick={onOpen} className="flex min-h-11 w-full items-center gap-2 rounded-lg text-left transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2">
      <TokenIcon symbol={symbol} size={32} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-bold">{name} <span className="font-normal text-muted-foreground">· {t("últimos 7 días")}</span></p>
        {cap && <p className="text-[11px] text-muted-foreground">{t("Valor de mercado")}: {cap}</p>}
      </div>
    </button>
    {pts.some((c) => c.source === "coinbase") && <p className="mt-1 text-[11px] text-muted-foreground">{locale.startsWith("en") ? "Coinbase reference price" : "Precio de referencia de Coinbase"}</p>}
    <p className="mt-2 flex items-center gap-2">
      <span className="font-display text-2xl font-extrabold tabular-nums">{live ? formatCoinPrice(last) : "…"}</span>
      {pct != null && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{up ? "▲ +" : "▼ "}{pct.toFixed(1)}%</span>}
    </p>
    <MarketPulse vaults={[coin]} />
    <button type="button" onClick={onOpen} className="mt-3 flex w-full items-center justify-center rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground transition active:scale-95">👉 {t("Oprime aquí para ver la bóveda")}</button>
  </section>;
}
