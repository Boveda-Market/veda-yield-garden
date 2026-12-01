import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { geckoCandles, POOL_RE, type RawCandle } from "./gecko-candles";
import { VAULTS } from "./vaults";

/** Only the app's own vault pools can be charted, so visitors cannot use the server (and its candle API key) to look up arbitrary pools. */
export const CHART_POOLS: ReadonlySet<string> = new Set(VAULTS.map((v) => v.pool));
export const isChartPool = (pool: string) => POOL_RE.test(pool) && CHART_POOLS.has(pool);

const SPEC = {
  "1m": { tf: "minute", agg: 1, count: 300, ttl: 60_000, be: "1m", secs: 300 * 60 },
  "1h": { tf: "hour", agg: 1, count: 168, ttl: 5 * 60_000, be: "1H", secs: 168 * 3600 },
  "4h": { tf: "hour", agg: 4, count: 180, ttl: 5 * 60_000, be: "4H", secs: 180 * 4 * 3600 },
  "1d": { tf: "day", agg: 1, count: 1000, ttl: 10 * 60_000, be: "1D", secs: 1000 * 86400 },
  day: { tf: "day", agg: 1, count: 90, ttl: 10 * 60_000, be: "1D", secs: 90 * 86400 },
} as const;

/** A denser shared series that can stand in for a busy range: its own real candles, trimmed to the window (never invented points). */
const WIDER: Partial<Record<keyof typeof SPEC, { from: keyof typeof SPEC; ms: number }>> = {
  "1h": { from: "4h", ms: 7 * 86_400_000 },
};

type Entry = { at: number; data: RawCandle[] };
const cache = new Map<string, Entry>();
// Keep completed data only: a Worker cannot await another request's fetch or timer.

function borrowed(pool: string, range: keyof typeof SPEC): RawCandle[] | null {
  const w = WIDER[range]; if (!w) return null;
  const src = cache.get(`${pool}:${w.from}`)?.data; if (!src) return null;
  const cut = Date.now() - w.ms, list = src.filter((c) => c.t >= cut);
  return list.length > 10 ? list : null;
}

/** Pool candles fetched server-side and shared by every visitor (cached per pool+range), so phones never hit the public rate limit and a failed refresh keeps the last good series. */
export const getPoolCandles = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ pool: z.string().regex(POOL_RE).refine(isChartPool, "Bóveda no disponible"), range: z.enum(["1m", "1h", "4h", "1d", "day"]) }).parse(d))
  .handler(async ({ data }) => {
    const spec = SPEC[data.range];
    const key = `${data.pool}:${data.range}`;
    const stored = cache.get(key);
    const cutoff = Date.now() - spec.secs * 1000;
    const retained = stored?.data.filter((c) => c.t >= cutoff && c.t <= Date.now()) ?? [];
    const hit = stored ? { at: stored.at, data: retained } : undefined;
    const usable = (list: RawCandle[]) => data.range === "day" ? list.length > 0 : list.length > 10;
    if (hit && usable(hit.data) && Date.now() - hit.at < spec.ttl) return hit.data;
    try {
      const vaultId = VAULTS.find((v) => v.pool === data.pool)?.id;
      const load = async () => {
        const { coinbaseCandles, coinbaseProductFor } = await import("./coinbase-candles.server");
        const product = coinbaseProductFor(vaultId);
        // Exchange reference prices stay separate from exact-pool financial reads.
        if (product) return coinbaseCandles(product, spec.secs / spec.count, spec.count);
        const backup = async () => {
          if (data.range !== "1m" && data.range !== "day") return [];
          const { meteoraCandles } = await import("./meteora-candles.server");
          return (await meteoraCandles(data.pool, data.range === "1m" ? "5m" : "24h", spec.secs)) ?? [];
        };
        // GeckoTerminal first (1-minute detail); the official Meteora series fills in when it is busy or sparse.
        const g = await geckoCandles(data.pool, spec.tf, spec.agg, spec.count).catch(() => [] as RawCandle[]);
        return usable(g.filter((c) => c.t >= cutoff)) ? g : await backup();
      };
      const fresh = (await load()).filter((c) => c.t >= cutoff && c.t <= Date.now());
      // Sparse responses cannot overwrite a detailed in-window series.
      const result = usable(fresh) ? fresh : usable(retained) ? retained : borrowed(data.pool, data.range) ?? [];
      // Only successful upstream series earn the normal TTL; empty failures never block recovery.
      if (usable(fresh)) cache.set(key, { at: Date.now(), data: fresh });
      if (cache.size > 200) { const oldest = cache.keys().next().value; if (oldest) cache.delete(oldest); }
      return result;
    } catch {
      return usable(retained) ? retained : borrowed(data.pool, data.range) ?? [];
    }
  });
