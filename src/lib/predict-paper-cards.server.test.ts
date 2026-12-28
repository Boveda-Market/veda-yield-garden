import { beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ filters: [] as [string, unknown][], update: vi.fn(), upsert: vi.fn(), readable: vi.fn(), result: { data: [{ play_id: "auto:POLY-1:up:1" }], error: null } as { data: Record<string, unknown>[]; error: unknown } }));
vi.mock("./trade-guard.server", () => ({ assertReadableWallet: mock.readable }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => {
  const chain = { update: (v: unknown) => { mock.update(v); return chain; }, upsert: (v: unknown, o: unknown) => { mock.upsert(v, o); return Promise.resolve({ error: null }); }, select: () => chain, eq: (k: string, v: unknown) => { mock.filters.push([k, v]); return chain; }, is: (k: string, v: unknown) => { mock.filters.push([k, v]); return chain; }, lte: (k: string, v: unknown) => { mock.filters.push([k, v]); return chain; }, order: () => chain, limit: () => chain, or: () => chain, then: (resolve: (v: typeof mock.result) => unknown) => Promise.resolve(mock.result).then(resolve) }; return chain;
} } }));
import { dismissAllOwnPaperCards, dismissOwnPaperCard, readOwnPaperHistory, writePaperRow } from "./predict-paper.server";
import { paperOpen, paperStep } from "./predict-paper";
beforeEach(() => {
  mock.filters = []; mock.update.mockClear(); mock.upsert.mockClear(); mock.readable.mockClear();
  mock.result = { data: [{ play_id: "auto:POLY-1:up:1" }], error: null };
  vi.stubEnv("PRIVY_APP_SECRET", "test-only-not-a-credential");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ linked_accounts: [{ type: "email", address: "packratagent@gmail.com" }] }) }));
});
describe("tarjetas privadas guardadas", () => {
  it("dismisses only the account's recorded automatic result without deleting any analysis", async () => {
    await dismissOwnPaperCard("owner-cards", "wallet-1", "auto:POLY-1:up:1");
    expect(mock.readable).toHaveBeenCalledWith("owner-cards", "wallet-1");
    expect(mock.filters).toEqual([["privy_user_id", "owner-cards"], ["wallet", "wallet-1"], ["play_id", "auto:POLY-1:up:1"], ["auto", true]]);
    expect(Object.keys(mock.update.mock.calls[0]![0])).toEqual(["dismissed_at"]);
  });
  it("cannot dismiss an open or another account's unrecorded position", async () => {
    mock.result.data = [];
    await expect(dismissOwnPaperCard("owner-cards", "wallet-1", "not-recorded")).rejects.toThrow("No se pudo cerrar");
  });
  it("filters dismissed cards on every history read", async () => {
    mock.result.data = [];
    expect(await readOwnPaperHistory("owner-cards", "wallet-1", null)).toEqual({ plays: [], count: 0, next: null });
    expect(mock.filters).toContainEqual(["dismissed_at", null]);
    expect(mock.filters).toContainEqual(["privy_user_id", "owner-cards"]);
    expect(mock.filters).toContainEqual(["wallet", "wallet-1"]);
  });
  it("filters duration before paging, rather than filtering the first page in the browser", async () => {
    mock.result.data = [];
    await readOwnPaperHistory("owner-cards", "wallet-1", { at: "2026-12-27T00:00:00Z", id: "auto:last" }, "4h");
    expect(mock.filters).toContainEqual(["round_window", "4h"]);
  });
  it("clears every recorded automatic card with one scoped update, without a page or duration limit", async () => {
    await dismissAllOwnPaperCards("owner-cards", "wallet-1");
    expect(mock.readable).toHaveBeenCalledWith("owner-cards", "wallet-1");
    expect(mock.filters.slice(0, 4)).toEqual([["privy_user_id", "owner-cards"], ["wallet", "wallet-1"], ["auto", true], ["dismissed_at", null]]);
    expect(mock.filters[4]?.[0]).toBe("closed_at");
    expect(mock.filters).not.toContainEqual(["round_window", "4h"]);
    expect(Object.keys(mock.update.mock.calls[0]![0])).toEqual(["dismissed_at"]);
    expect(mock.upsert).not.toHaveBeenCalled();
  });
  it("reports bulk-clear failure instead of pretending cards were cleared", async () => {
    mock.result.error = new Error("offline");
    await expect(dismissAllOwnPaperCards("owner-cards", "wallet-1")).rejects.toThrow("No se pudieron limpiar");
  });
  it("late final records never overwrite a card's dismissal", async () => {
    const at = 1_800_000_000_000;
    const p = paperOpen({ eventId: "e", marketId: "POLY-1", downMarketId: "POLY-2", asset: "BTC", window: "5m", openTime: at / 1000, closeTime: at / 1000 + 300, upPrice: 0.3, downPrice: 0.7, volume: 0 }, "up", 5_000_000n, at)!;
    const finished = paperStep(p, 0.15, at + 10_000);
    expect(await writePaperRow("owner-cards", "wallet-1", finished, true, true)).toBe(true);
    expect(mock.upsert.mock.calls[0]?.[0]).not.toHaveProperty("dismissed_at");
  });
  it("saves the opposite reentry profile and returns it in the owner's history", async () => {
    const at = 1_800_000_000_000;
    const p = paperOpen({ eventId: "e", marketId: "POLY-1", downMarketId: "POLY-2", asset: "BTC", window: "15m", openTime: at / 1000, closeTime: at / 1000 + 900, upPrice: 0.4, downPrice: 0.6, volume: 0 }, "down", 5_000_000n, at)!;
    const finished = paperStep({ ...p, id: "auto:POLY-1:down:2", profile: "opposite-trail-15m-v1", protection: "hold-v1" }, 0.8, at + 900_000);
    expect(await writePaperRow("owner-cards", "wallet-1", finished, true, true)).toBe(true);
    expect(mock.upsert.mock.calls[0]?.[0]).toMatchObject({ profile: "opposite-trail-15m-v1", play_id: "auto:POLY-1:down:2", auto: true });
    mock.result.data = [{ play_id: "auto:POLY-1:down:2", profile: "opposite-trail-15m-v1", asset: "BTC", round_window: "15m", side: "down", entry_price: 0.6, cost_micro: 5000000, final_micro: 8333333, outcome: "ended", opened_at: new Date(at).toISOString(), closed_at: new Date(at + 900_000).toISOString(), round_close_at: new Date(at + 900_000).toISOString(), peak_micro: 8333333, events: [] }];
    expect((await readOwnPaperHistory("owner-cards", "wallet-1", null)).plays[0]).toMatchObject({ profile: "opposite-trail-15m-v1", state: "ended" });
  });
});