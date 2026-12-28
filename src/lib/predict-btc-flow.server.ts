import { btcBook, btcFlow, btcTrade, type BtcFlow, type BtcTrade } from "./predict-btc-flow";

const BASE = "https://api.exchange.coinbase.com/products/BTC-USD";
/** One bounded capture per watch block; never a request per account or price tick. */
export async function readBtcFlow(): Promise<BtcFlow | null> {
  const signal = AbortSignal.timeout(4000);
  const get = async (path: string) => {
    try {
      const res = await fetch(`${BASE}/${path}`, { signal, headers: { accept: "application/json", "User-Agent": "BovedaMarket/1.0" } });
      if (!res.ok || !res.body) return null;
      // Level-2 responses grow with the venue's book; cap bytes before parsing.
      const reader = res.body.getReader(), chunks: Uint8Array[] = [];
      let bytes = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 3_000_000) { await reader.cancel(); return null; }
        chunks.push(value);
      }
      const buffer = new Uint8Array(bytes); let offset = 0;
      for (const c of chunks) { buffer.set(c, offset); offset += c.byteLength; }
      return { data: JSON.parse(new TextDecoder().decode(buffer)) as unknown, after: res.headers.get("cb-after") };
    } catch { return null; }
  };
  const [first, bookRaw] = await Promise.all([get("trades?limit=1000"), get("book?level=2")]);
  const now = Date.now();
  const book = btcBook(bookRaw?.data, now);
  let end = Math.floor(now / 1000), complete = false;
  const trades: BtcTrade[] = [];
  let page = first;
  const cursors = new Set<string>();
  for (let i = 0; i < 3 && page; i++) {
    if (!Array.isArray(page.data) || page.data.length === 0 || page.data.length > 1000) break;
    const parsed = page.data.map(btcTrade);
    if (parsed.some((t) => !t)) break;
    const rows = parsed as BtcTrade[];
    if (i === 0) {
      end = Math.max(...rows.map((t) => t.time));
      if (now / 1000 - end > 10 || end > now / 1000 + 2) break;
    }
    trades.push(...rows);
    if (rows.some((t) => t.time <= end - 60)) { complete = true; break; }
    if (!page.after || cursors.has(page.after) || i === 2) break;
    cursors.add(page.after);
    page = await get(`trades?limit=1000&after=${encodeURIComponent(page.after)}`);
  }
  // Revalidate at completion: slow pagination must not make a stale book look current.
  const finished = Date.now();
  if (finished / 1000 - end > 10) complete = false;
  const freshBook = book && finished / 1000 - book.bookAt <= 10 ? book : null;
  if (!complete && !freshBook) return null;
  return btcFlow(trades, end, complete, freshBook, finished);
}