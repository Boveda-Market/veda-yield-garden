/** Source-specific research measurements, never trading signals or settlement data. */
export type BtcTrade = { id: number; time: number; size: number; makerSide: "buy" | "sell" };
export type BtcFlow = {
  observedAt: number; windowStartAt: number; windowEndAt: number;
  cvd60Btc: number | null; takerBuyPct: number | null; takerSellPct: number | null;
  tradeCount: number; tradesComplete: boolean;
  obi20Pct: number | null; bookAt: number | null;
  source: "coinbase-btc-usd"; classifier: "btc-flow-v1";
};

/** Coinbase reports the maker side: a resting sell is an aggressive BUY, not a sell. */
export function btcTrade(raw: unknown): BtcTrade | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = r["trade_id"], side = r["side"], size = Number(r["size"]);
  const time = typeof r["time"] === "string" ? Date.parse(r["time"]) / 1000 : NaN;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 0 ||
    (side !== "buy" && side !== "sell") || !Number.isFinite(size) || size <= 0 || !Number.isFinite(time)) return null;
  return { id, makerSide: side, size, time };
}

/** Top 20 aggregated levels on each side, base BTC size, not number of orders. */
export function btcBook(raw: unknown, nowMs: number): { obi20Pct: number; bookAt: number } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const at = typeof r["time"] === "string" ? Date.parse(r["time"]) : NaN;
  if (!Number.isFinite(at) || nowMs - at > 10_000 || at > nowMs + 2000) return null;
  const levels = (rawLevels: unknown, descending: boolean) => {
    if (!Array.isArray(rawLevels) || rawLevels.length < 20) return null;
    let total = 0, previous = descending ? Infinity : 0;
    for (const row of rawLevels.slice(0, 20)) {
      if (!Array.isArray(row)) return null;
      const price = Number(row[0]), size = Number(row[1]);
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(size) || size <= 0 ||
        (descending ? price >= previous : price <= previous)) return null;
      total += size; previous = price;
    }
    return total;
  };
  const bids = levels(r["bids"], true), asks = levels(r["asks"], false);
  if (bids === null || asks === null) return null;
  return { obi20Pct: (bids - asks) / (bids + asks) * 100, bookAt: at / 1000 };
}

export function btcFlow(trades: readonly BtcTrade[], end: number, complete: boolean,
  book: ReturnType<typeof btcBook>, nowMs: number): BtcFlow {
  const unique = new Map(trades.filter((t) => t.time > end - 60 && t.time <= end).map((t) => [t.id, t]));
  let buys = 0, sells = 0;
  for (const t of unique.values()) { if (t.makerSide === "sell") buys += t.size; else sells += t.size; }
  const total = buys + sells;
  return {
    observedAt: Math.floor(nowMs / 1000), windowStartAt: end - 60, windowEndAt: end,
    cvd60Btc: complete && total > 0 ? buys - sells : null,
    takerBuyPct: complete && total > 0 ? buys / total * 100 : null,
    takerSellPct: complete && total > 0 ? sells / total * 100 : null,
    tradeCount: unique.size, tradesComplete: complete,
    obi20Pct: book?.obi20Pct ?? null, bookAt: book?.bookAt ?? null,
    source: "coinbase-btc-usd", classifier: "btc-flow-v1",
  };
}