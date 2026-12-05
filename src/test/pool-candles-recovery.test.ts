import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ inputValidator: (validate: (input: unknown) => unknown) => ({
    handler: (handler: (input: { data: unknown }) => unknown) => (input: { data: unknown }) => handler({ data: validate(input.data) }),
  }) }),
}));
vi.mock("@/lib/gecko-candles", () => ({ POOL_RE: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, geckoCandles: state.load }));
vi.mock("@/lib/meteora-candles.server", () => ({ meteoraCandles: vi.fn(async () => []) }));
vi.mock("@/lib/coinbase-candles.server", () => ({ coinbaseProductFor: () => null, coinbaseCandles: vi.fn(async () => []) }));

describe("request-local candle recovery", () => {
  const pool = "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9";
  const points = () => Array.from({ length: 40 }, (_, i) => ({ t: Date.now() - (40 - i) * 86_400_000, c: 100 + i, v: 1 }));
  beforeEach(() => { vi.resetModules(); state.load.mockReset(); });
  it("retries immediately after an upstream failure instead of caching an empty result for 10 minutes", async () => {
    state.load.mockRejectedValueOnce(new Error("busy")).mockResolvedValueOnce(points());
    const { getPoolCandles } = await import("@/lib/pool-candles.functions");
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toEqual([]);
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toHaveLength(40);
    expect(state.load).toHaveBeenCalledTimes(2);
  });
  it("does not cache an empty successful response either", async () => {
    state.load.mockResolvedValueOnce([]).mockResolvedValueOnce(points());
    const { getPoolCandles } = await import("@/lib/pool-candles.functions");
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toEqual([]);
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toHaveLength(40);
  });
  it("keeps successful daily history cached", async () => {
    state.load.mockResolvedValue(points());
    const { getPoolCandles } = await import("@/lib/pool-candles.functions");
    await getPoolCandles({ data: { pool, range: "day" } });
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toHaveLength(40);
    expect(state.load).toHaveBeenCalledTimes(1);
  });
  it("accepts eight real daily candles for a seven-day comparison without requiring chart density", async () => {
    state.load.mockResolvedValue(points().slice(-8));
    const { getPoolCandles } = await import("@/lib/pool-candles.functions");
    expect(await getPoolCandles({ data: { pool, range: "day" } })).toHaveLength(8);
  });
});