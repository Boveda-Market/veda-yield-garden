import { z } from "zod";
import type { RawCandle } from "./gecko-candles";

const schema = z.object({ data: z.array(z.object({ timestamp: z.number(), close: z.number(), volume: z.number().optional() })).nullish() });

/** Official Meteora candles for an exact pool (backup when GeckoTerminal is busy). Tries both public data hosts; null when neither answers. */
export async function meteoraCandles(pool: string, timeframe: "5m" | "24h", seconds: number): Promise<RawCandle[] | null> {
  const now = Math.floor(Date.now() / 1000);
  for (const host of ["dlmm.datapi.meteora.ag", "damm-v2.datapi.meteora.ag"]) {
    try {
      const res = await fetch(`https://${host}/pools/${pool}/ohlcv?timeframe=${timeframe}&start_time=${now - seconds}&end_time=${now}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const list = schema.safeParse(await res.json()).data?.data ?? [];
      if (!list.length) continue;
      return list.map((c) => ({ t: c.timestamp * 1000, c: c.close, v: c.volume ?? 0 })).filter((c) => c.c > 0 && Number.isFinite(c.c)).sort((a, b) => a.t - b.t);
    } catch { /* try the other host */ }
  }
  return null;
}
