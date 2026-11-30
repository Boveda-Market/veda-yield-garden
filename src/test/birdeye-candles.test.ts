import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("candle source quota recovery", () => {
  it("skips the exhausted source for five minutes instead of rejecting every refresh", async () => {
    vi.resetModules();
    vi.stubEnv("BIRDEYE_API_KEY", "test-key");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const clock = vi.spyOn(Date, "now").mockReturnValue(1_800_000_000_000);
    const fetch = vi.fn().mockImplementation(async () => new Response('{"success":false,"message":"Compute units usage limit exceeded"}', { status: 400 }));
    vi.stubGlobal("fetch", fetch);
    const { birdeyeCandles } = await import("@/lib/birdeye-candles.server");
    expect(await birdeyeCandles("pool", "1m", 18_000)).toBeNull();
    expect(await birdeyeCandles("pool", "1m", 18_000)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
    clock.mockReturnValue(1_800_000_300_000);
    await birdeyeCandles("pool", "1m", 18_000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});