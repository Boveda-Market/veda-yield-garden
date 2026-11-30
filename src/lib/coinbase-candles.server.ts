import { z } from "zod";
import type { RawCandle } from "./gecko-candles";

export const coinbaseProductFor = (vaultId: string | undefined) => vaultId === "btc" ? "BTC-USD" : vaultId === "sol" ? "SOL-USD" : null;
const rowsSchema = z.array(z.tuple([z.number().finite(), z.number().finite(), z.number().finite(), z.number().finite(), z.number().finite(), z.number().finite()]));

/** Exchange reference prices only: never use exchange volume as the vault's volume or interest. */
export async function coinbaseCandles(product: "BTC-USD" | "SOL-USD", interval: number, count: number, now = Date.now()): Promise<RawCandle[]> {
  const granularity = interval === 14_400 ? 3600 : interval;
  const end = Math.floor(now / 1000 / interval) * interval;
  const start = end - count * interval;
  const candles = new Map<number, RawCandle>();
  for (let cursor = end; cursor > start; cursor -= 300 * granularity) {
    const from = Math.max(start, cursor - 300 * granularity);
    const qs = new URLSearchParams({ granularity: String(granularity), start: new Date(from * 1000).toISOString(), end: new Date(cursor * 1000).toISOString() });
    const res = await fetch(`https://api.exchange.coinbase.com/products/${product}/candles?${qs}`, { headers: { accept: "application/json", "User-Agent": "BovedaMarket/1.0" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error("Reference candles unavailable");
    const rows = rowsSchema.parse(await res.json());
    for (const [t, , , , c] of rows) {
      if (t >= start && t <= end && c > 0) candles.set(t, { t: t * 1000, c, v: 0, source: "coinbase" });
    }
  }
  const sorted = [...candles.values()].sort((a, b) => a.t - b.t);
  if (interval !== 14_400) return sorted.slice(-count);
  const buckets = new Map<number, RawCandle>();
  for (const candle of sorted) {
    const t = Math.floor(candle.t / (interval * 1000)) * interval * 1000;
    buckets.set(t, { ...candle, t });
  }
  return [...buckets.values()].slice(-count);
}