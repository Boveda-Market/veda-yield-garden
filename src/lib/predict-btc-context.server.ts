import { btcContext, type BtcCandle, type BtcContext } from "./predict-btc-context";

/** One bounded public reference request per watch block, never per account or 5-second tick. */
export async function readBtcContext(): Promise<BtcContext | null> {
  try {
    const now = Date.now();
    const end = Math.floor(now / 60_000) * 60;
    const qs = new URLSearchParams({ granularity: "60", start: new Date((end - 65 * 60) * 1000).toISOString(), end: new Date(end * 1000).toISOString() });
    const res = await fetch(`https://api.exchange.coinbase.com/products/BTC-USD/candles?${qs}`, {
      headers: { accept: "application/json", "User-Agent": "BovedaMarket/1.0" }, signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!Array.isArray(data) || data.length > 350) return null;
    const candles: BtcCandle[] = [];
    for (const row of data) {
      if (Array.isArray(row) && row.length === 6 && row.every((x) => typeof x === "number" && Number.isFinite(x))) {
        candles.push({ t: row[0] as number, low: row[1] as number, high: row[2] as number, close: row[4] as number });
      }
    }
    return btcContext(candles, Date.now());
  } catch { return null; }
}
