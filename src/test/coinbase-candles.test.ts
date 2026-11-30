import { afterEach, describe, expect, it, vi } from "vitest";
import { coinbaseCandles, coinbaseProductFor } from "@/lib/coinbase-candles.server";

afterEach(() => vi.unstubAllGlobals());
describe("Coinbase chart references", () => {
  it("uses Coinbase only for Bitcoin and SOL", () => {
    expect(coinbaseProductFor("btc")).toBe("BTC-USD");
    expect(coinbaseProductFor("sol")).toBe("SOL-USD");
    for (const id of ["trump", "gta6", "dcty", "met", "unknown"]) expect(coinbaseProductFor(id)).toBeNull();
  });
  it("returns 300 real one-minute points covering five hours, not pool volume", async () => {
    const now = 1_800_000_000_000, end = now / 1000;
    const fetch = vi.fn(async (_input: string | URL | Request) => new Response(JSON.stringify(Array.from({ length: 300 }, (_, i) => [end - i * 60, 1, 4, 2, 60_000 + i, 123]))));
    vi.stubGlobal("fetch", fetch);
    const points = await coinbaseCandles("BTC-USD", 60, 300, now);
    expect(points).toHaveLength(300);
    expect(points[0]).toEqual({ t: now - 299 * 60_000, c: 60_299, v: 0, source: "coinbase" });
    expect(points[299]).toEqual({ t: now, c: 60_000, v: 0, source: "coinbase" });
    expect(String(fetch.mock.calls[0]?.[0])).toContain("BTC-USD/candles?granularity=60");
  });
  it("aggregates hourly closes into four-hour closes without interpolation", async () => {
    const now = 1_800_000_000_000, end = Math.floor(now / 1000 / 14_400) * 14_400;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(Array.from({ length: 8 }, (_, i) => [end - i * 3600, 1, 4, 2, 100 + i, 123])))));
    const points = await coinbaseCandles("SOL-USD", 14_400, 2, now);
    expect(points).toHaveLength(2);
    expect(points.map((p) => p.c)).toEqual([101, 100]);
    expect(points[1]?.t).toBe(end * 1000);
  });
  it("rejects upstream failures instead of returning synthetic points", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 429 })));
    await expect(coinbaseCandles("BTC-USD", 60, 300)).rejects.toThrow("Reference candles unavailable");
  });
});