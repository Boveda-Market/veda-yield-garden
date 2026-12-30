import { btcVolume, type BtcHourCandle, type BtcVolume } from "./predict-btc-volume";

/** One bounded public reference request per watch block: the last 50 hourly candles of BTC-USD. */
export async function readBtcVolume(): Promise<BtcVolume | null> {
  try {
    const now = Date.now();
    const end = Math.floor(now / 3_600_000) * 3600;
    const qs = new URLSearchParams({
      granularity: "3600",
      start: new Date((end - 50 * 3600) * 1000).toISOString(),
      end: new Date(end * 1000).toISOString(),
    });
    const res = await fetch(`https://api.exchange.coinbase.com/products/BTC-USD/candles?${qs}`, {
      headers: { accept: "application/json", "User-Agent": "BovedaMarket/1.0" }, signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length > 300) return null;
    const rows: BtcHourCandle[] = [];
    for (const row of data) {
      // Coinbase candles are [time, low, high, open, close, volume]; only the open time and the volume are kept.
      if (Array.isArray(row) && row.length === 6 && typeof row[0] === "number" && typeof row[5] === "number") {
        rows.push({ t: row[0], volume: row[5] });
      }
    }
    return btcVolume(rows, Date.now());
  } catch { return null; }
}
