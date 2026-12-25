import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wallet-actions", () => ({ USDC_MINT: "test-usdc" }));
const now = 1_800_000_010_000;
const event = (up: number | null, down: number | null) => ({
  eventId: "POLY-123", isActive: true, beginAt: String(1_800_000_000),
  metadata: { title: "Bitcoin Up or Down", slug: "btc-updown-5m-1800000000" },
  markets: [
    { marketId: "POLY-123", title: "Up", status: "open", closeTime: 1_800_000_300, pricing: { buyYesPriceUsd: up } },
    { marketId: "POLY-124", title: "Down", status: "open", closeTime: 1_800_000_300, pricing: { buyYesPriceUsd: down } },
  ],
});
beforeEach(() => { vi.resetModules(); vi.useFakeTimers(); vi.setSystemTime(now); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
describe("open rounds with unavailable or extreme order books", () => {
  it.each([[990000, 10000], [1000000, 0], [null, 500000]])("retains the open round with prices %s / %s", async (up, down) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: [event(up, down)] }))));
    const { listRounds } = await import("@/lib/predict.server");
    const rounds = await listRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({ closeTime: 1_800_000_300, upPrice: up === null ? null : up / 1e6, downPrice: down === null ? null : down / 1e6 });
  });
  it("rejects preparation of a new play in an extreme book before requesting an order", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ data: [event(990000, 10000)] })));
    vi.stubGlobal("fetch", fetcher);
    const { buildBuy } = await import("@/lib/predict.server");
    await expect(buildBuy("unused", { wallet: "unused", marketId: "POLY-123", isYes: true, amount: 10_000_000n })).rejects.toThrow("market not open");
    expect(fetcher.mock.calls).toHaveLength(4);
  });
  it("reports provider failure instead of caching an empty successful round list", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const { listRounds } = await import("@/lib/predict.server");
    await expect(listRounds()).rejects.toThrow("offline");
  });
  it("never retains an expired round", async () => {
    vi.setSystemTime(1_800_000_300_000);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: [event(990000, 10000)] }))));
    const { listRounds } = await import("@/lib/predict.server");
    expect(await listRounds()).toEqual([]);
  });
});