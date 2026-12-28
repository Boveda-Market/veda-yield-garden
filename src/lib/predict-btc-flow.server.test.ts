import { afterEach, describe, expect, it, vi } from "vitest";
import { readBtcFlow } from "./predict-btc-flow.server";
const row = (id: number, t: number) => ({ trade_id: id, side: "sell", size: "1", time: new Date(t * 1000).toISOString() });
const book = { time: new Date(1_200_000).toISOString(), bids: Array.from({ length: 20 }, (_, i) => [100 - i, "3", 1]), asks: Array.from({ length: 20 }, (_, i) => [101 + i, "1", 1]) };
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe("bounded flow source", () => {
  it("follows older pages to cover 60s and reads the book once", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1_200_000);
    const fetcher = vi.fn(async (url: string) => new Response(JSON.stringify(url.includes("book?") ? book : url.includes("after=") ? [row(1, 1139)] : [row(2, 1200)]), { headers: { "cb-after": "1" } }));
    vi.stubGlobal("fetch", fetcher);
    expect(await readBtcFlow()).toMatchObject({ cvd60Btc: 1, takerBuyPct: 100, obi20Pct: 50, tradesComplete: true });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it("caps pages and leaves uncovered flow absent while preserving the book", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1_200_000);
    let cursor = 0;
    const fetcher = vi.fn(async (url: string) => new Response(JSON.stringify(url.includes("book?") ? book : [row(++cursor, 1200)]), { headers: { "cb-after": String(cursor) } }));
    vi.stubGlobal("fetch", fetcher);
    expect(await readBtcFlow()).toMatchObject({ cvd60Btc: null, takerBuyPct: null, obi20Pct: 50, tradesComplete: false });
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
  it("returns no fabricated reference on provider failure and does not retry", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("unavailable")); vi.stubGlobal("fetch", fetcher);
    expect(await readBtcFlow()).toBeNull(); expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("rejects oversized payloads", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(" ".repeat(3_000_001))));
    expect(await readBtcFlow()).toBeNull();
  });
});