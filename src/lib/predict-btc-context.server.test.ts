import { afterEach, describe, expect, it, vi } from "vitest";
import { readBtcContext } from "./predict-btc-context.server";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe("bounded Bitcoin reference reader", () => {
  it("reads one public request and returns completed-minute context", async () => {
    vi.spyOn(Date, "now").mockReturnValue(3_900_000);
    const rows = Array.from({ length: 61 }, (_, i) => [240 + i * 60, 9999 + i, 10001 + i, 10000 + i, 10000 + i, 2]);
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(rows)));
    vi.stubGlobal("fetch", fetcher);
    expect(await readBtcContext()).toMatchObject({ priceUsd: 10060, candleCloseAt: 3900, regime: "up", regime30: "up", regime60: "up", source: "coinbase-btc-usd" });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("/products/BTC-USD/candles?granularity=60");
  });
  it("does not retry or manufacture context when the source fails", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("timeout"));
    vi.stubGlobal("fetch", fetcher);
    expect(await readBtcContext()).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("rejects malformed source responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"price":10000}')));
    expect(await readBtcContext()).toBeNull();
  });
});
