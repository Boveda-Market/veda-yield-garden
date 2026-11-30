import { getPoolCandles } from "./pool-candles.functions";

export type PoolCandle = { t: number; c: number; v: number; source?: "coinbase" };
export type CandleRange = "1m" | "1h" | "4h" | "1d";
/** Thinly traded (newer) vaults look flat over 5 h of 1-minute candles, so their charts show 7 days of 1-hour candles instead. */
const WEEK_CHART_VAULTS = new Set<string>([]);
export const chartRangeFor = (vaultId: string | undefined): "1m" | "1h" => vaultId && WEEK_CHART_VAULTS.has(vaultId) ? "1h" : "1m";

/** Chart resolutions: 1-minute for 1 h, 5-minute for 24 h (one fast request each), 1-hour for 7 d, 4-hour for 30 d (trading 1H/4H candles). */
export const RANGE_RES = {
  "1m": { tf: "minute", agg: 1, count: 300, ms: 5 * 3_600_000 },
  "1h": { tf: "hour", agg: 1, count: 168, ms: 7 * 86_400_000 },
  "4h": { tf: "hour", agg: 4, count: 180, ms: 30 * 86_400_000 },
  "1d": { tf: "day", agg: 1, count: 1000, ms: 1000 * 86_400_000 },
} as const;
export type ChartRange = keyof typeof RANGE_RES;

/** Fewer real points than this draws an artificial-looking line, so the chart keeps loading and retries instead. */
export const MIN_DENSE = 10;

/** Shared recent-swing window: the strategy card and the Portafolio chart both draw 1-minute candles over the last 5 h. */
export const SWING_RANGE: ChartRange = "1m";
export const SWING_WINDOW_MS = RANGE_RES[SWING_RANGE].ms;

/** Candles inside the shared swing window (oldest first); `now` is injectable so the cut is testable. */
export function swingCandles(candles: PoolCandle[], now = Date.now()): PoolCandle[] {
  return candles.filter((c) => c.t >= now - SWING_WINDOW_MS);
}

/** Candles for an exact pool (oldest first) at the range's resolution, served through the shared server cache. */
export async function fetchRangeCandles(pool: string, range: ChartRange, _signal?: AbortSignal): Promise<PoolCandle[]> {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pool)) return [];
  const fresh = await getPoolCandles({ data: { pool, range } }).catch(() => []);
  // Full series are kept on the device; a short busy-source fallback never replaces a good saved line.
  if (fresh.length > MIN_DENSE) { saveCachedCandles(pool, range, fresh); return fresh; }
  const old = readCachedCandles(pool, range); if (old) return old;
  // Never draw a misleading three-point substitute when actual candles are unavailable.
  throw new Error("Gráfica no disponible por ahora");
}

const CACHE_KEY = (pool: string, range: string) => `boveda:candles:v2:${range}:${pool}`;
type CachedRange = ChartRange | "day";

/** Device history survives visits; never reuse a series outside the requested time window. */
export function cachedCandlesForRange(value: unknown, range: CachedRange, now = Date.now()): PoolCandle[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const start = now - (range === "day" ? 90 * 86_400_000 : RANGE_RES[range].ms);
  const recent = value.filter((c): c is PoolCandle => c !== null && typeof c === "object"
    && typeof c.t === "number" && Number.isFinite(c.t) && c.t >= start && c.t <= now
    && typeof c.c === "number" && Number.isFinite(c.c) && c.c > 0
    && typeof c.v === "number" && Number.isFinite(c.v) && c.v >= 0).sort((a, b) => a.t - b.t);
  return recent.length > (range === "day" ? 0 : MIN_DENSE) ? recent : undefined;
}

/** Last good series kept on the device so a refresh draws the full line instantly (client only; null on the server). */
export function readCachedCandles(pool: string, range: CachedRange): PoolCandle[] | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(CACHE_KEY(pool, range));
    return cachedCandlesForRange(raw ? JSON.parse(raw) : null, range);
  } catch { return undefined; }
}

function saveCachedCandles(pool: string, range: CachedRange, list: PoolCandle[]) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(CACHE_KEY(pool, range), JSON.stringify(list)); } catch { /* storage full */ }
}

/** Candles for «Rendimiento y Mercado»: 5-minute for 24 h (one fast request), 1-hour for 7 d. */
export function fetchPoolCandles(pool: string, range: CandleRange, signal?: AbortSignal): Promise<PoolCandle[]> {
  return fetchRangeCandles(pool, range, signal);
}

/** Global market line over time: each vault's value moved by its own price (carried forward), summed on the densest vault's timestamps. */
export function intradayGlobal(vaults: { value: number; candles: PoolCandle[] }[]): { t: number; v: number }[] {
  // Sparse series (busy-source checkpoints) would carry one value across the window and fake a flat-then-dive line, so they count as flat value.
  const best = Math.max(0, ...vaults.map((v) => v.candles.length));
  const ok = (v: { candles: PoolCandle[] }) => v.candles.length >= Math.min(10, best);
  const live = vaults.filter((v) => v.candles.length && ok(v));
  if (!live.length) return [];
  const flat = vaults.filter((v) => !live.includes(v)).reduce((s, v) => s + v.value, 0);
  const grid = live.reduce((a, v) => (v.candles.length > a.length ? v.candles : a), live[0]!.candles);
  const idx = live.map(() => 0), last = live.map((v) => v.candles[0]!.c), now = live.map((v) => v.candles[v.candles.length - 1]?.c ?? 1);
  return grid.map(({ t }) => ({ t, v: flat + live.reduce((s, v, k) => {
    let j = idx[k]!;
    while (j < v.candles.length && v.candles[j]!.t <= t) last[k] = v.candles[j++]!.c;
    idx[k] = j;
    return s + v.value * (last[k]! / now[k]!);
  }, 0) }));
}

/** Running interest paid by the pool: each candle's volume × fee ratio (fees24h / volume24h). Never decreases. */
export function cumulativeInterest(candles: PoolCandle[], feeRatio: number): number[] {
  let s = 0;
  return candles.map((c) => (s += c.v * Math.max(0, feeRatio)));
}

/** Real daily closes with device fallback; unavailable history is never fabricated. */
export async function fetchDailyCloses(pool: string, n: number, _signal?: AbortSignal): Promise<PoolCandle[]> {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pool)) return [];
  const fresh = await getPoolCandles({ data: { pool, range: "day" } }).catch(() => []);
  const valid = cachedCandlesForRange(fresh, "day");
  const saved = readCachedCandles(pool, "day");
  // Merge real timestamps so a partial refresh cannot erase the historical cutoff.
  const list = [...new Map([...(saved ?? []), ...(valid ?? [])].map((c) => [c.t, c])).values()].sort((a, b) => a.t - b.t);
  if (!list.length) throw new Error("Historial no disponible por ahora");
  saveCachedCandles(pool, "day", list);
  return list.slice(-Math.min(Math.max(n, 2), 90));
}

/** Close price for each day start (carries the previous close forward when a day has no candle). */
export function closesForDays(candles: PoolCandle[], dayStarts: number[]): (number | null)[] {
  let j = 0, last: number | null = null;
  return dayStarts.map((s) => { while (j < candles.length && candles[j]!.t < s + 86_400_000) last = candles[j++]!.c; return last; });
}

/** Global market line: today's value of each vault moved back in time by its token's price ratio, summed. */
export function globalMarket(vaults: { value: number; closes: (number | null)[] }[], n: number): number[] {
  return Array.from({ length: n }, (_, d) => vaults.reduce((s, v) => { const now = v.closes[n - 1], c = v.closes[d]; return s + (now && c ? v.value * (c / now) : v.value); }, 0));
}
