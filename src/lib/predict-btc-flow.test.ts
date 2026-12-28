import { describe, expect, it } from "vitest";
import { btcTrade, btcBook, btcFlow } from "./predict-btc-flow";

const trade = (id: number, side: "buy" | "sell", size: number, time = 1200) => ({ id, makerSide: side, size, time });
const book = (bidSize = 3, askSize = 1) => ({ time: new Date(1_200_000).toISOString(),
  bids: Array.from({ length: 20 }, (_, i) => [100 - i, bidSize, 1]),
  asks: Array.from({ length: 20 }, (_, i) => [101 + i, askSize, 1]) });

describe("Bitcoin research flow", () => {
  it("inverts Coinbase maker side and computes volume-weighted aggressive flow", () => {
    const parsed = btcTrade({ trade_id: 1, side: "sell", size: "3", time: new Date(1_200_000).toISOString() });
    expect(parsed).toEqual(trade(1, "sell", 3));
    expect(btcFlow([parsed!, trade(2, "buy", 1)], 1200, true, null, 1_200_000))
      .toMatchObject({ cvd60Btc: 2, takerBuyPct: 75, takerSellPct: 25, tradeCount: 2 });
  });
  it("deduplicates trades and restricts the exact trailing 60 seconds", () => {
    expect(btcFlow([trade(1, "sell", 3), trade(1, "sell", 3), trade(2, "buy", 100, 1140), trade(3, "buy", 100, 1201)],
      1200, true, null, 1_200_000)).toMatchObject({ cvd60Btc: 3, tradeCount: 1 });
  });
  it("leaves incomplete trade metrics absent instead of inventing a 60s reading", () => {
    expect(btcFlow([trade(1, "sell", 3)], 1200, false, { obi20Pct: 50, bookAt: 1200 }, 1_200_000))
      .toMatchObject({ cvd60Btc: null, takerBuyPct: null, takerSellPct: null, obi20Pct: 50, tradesComplete: false });
  });
  it("does not give an empty trade window a neutral buying percentage", () => {
    expect(btcFlow([], 1200, true, null, 1_200_000).takerBuyPct).toBeNull();
  });
  it("computes top-20 OBI using BTC size on both sides", () => {
    expect(btcBook(book(), 1_200_000)).toEqual({ obi20Pct: 50, bookAt: 1200 });
    expect(btcBook(book(1, 3), 1_200_000)?.obi20Pct).toBe(-50);
  });
  it("rejects stale, short, crossed-order or malformed books", () => {
    expect(btcBook(book(), 1_211_000)).toBeNull();
    expect(btcBook({ ...book(), bids: [] }, 1_200_000)).toBeNull();
    expect(btcBook({ ...book(), bids: book().bids.reverse() }, 1_200_000)).toBeNull();
    expect(btcTrade({ trade_id: 1, side: "buy", size: "bad", time: "bad" })).toBeNull();
  });
});