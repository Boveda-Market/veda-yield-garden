/** Completed-hour volume reference; only the main automatic 15m paper entry uses its brake. Never a settlement oracle. */
export type BtcHourCandle = { t: number; volume: number };
export type BtcVolume = {
  observedAt: number; windowEndAt: number;
  volume24hBtc: number; volumePrev24hBtc: number; volume24hChangePct: number;
  source: "coinbase-btc-usd"; classifier: "btc-volume-v1";
};
/** Two full 24h windows of completed hourly candles; a gap, a short history or a stale feed yields no reference. */
export const BTC_VOLUME = { hours: 24, maxAgeSeconds: 7200 } as const;

const sum = (window: readonly [number, number][]) => window.reduce((total, [, volume]) => total + volume, 0);

/** Compares the last 24 completed hours of BTC-USD volume with the 24 hours before them. */
export function btcVolume(rows: readonly BtcHourCandle[], nowMs: number): BtcVolume | null {
  const now = Math.floor(nowMs / 1000);
  const unique = new Map<number, number>();
  for (const r of rows) {
    if (!Number.isInteger(r.t) || r.t % 3600 !== 0) continue;
    if (r.t + 3600 > now) continue;
    if (!Number.isFinite(r.volume) || r.volume < 0) continue;
    unique.set(r.t, r.volume);
  }
  const hours = [...unique.entries()].sort((a, b) => a[0] - b[0]);
  const recent48 = hours.slice(-BTC_VOLUME.hours * 2);
  if (recent48.length < BTC_VOLUME.hours * 2) return null;
  if (recent48.some(([t], i) => i > 0 && t - recent48[i - 1]![0] !== 3600)) return null;
  const last = recent48[recent48.length - 1]!;
  if (now - (last[0] + 3600) > BTC_VOLUME.maxAgeSeconds) return null;
  const volumePrev24hBtc = sum(recent48.slice(0, BTC_VOLUME.hours));
  const volume24hBtc = sum(recent48.slice(BTC_VOLUME.hours));
  if (volumePrev24hBtc <= 0) return null;
  return {
    observedAt: now, windowEndAt: last[0] + 3600,
    volume24hBtc, volumePrev24hBtc,
    volume24hChangePct: (volume24hBtc / volumePrev24hBtc - 1) * 100,
    source: "coinbase-btc-usd", classifier: "btc-volume-v1",
  };
}
