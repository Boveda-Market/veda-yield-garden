import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { BtcVolume } from "@/lib/predict-btc-volume";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), volume: vi.fn(), rounds: vi.fn(), write: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock("@/lib/predict.server", () => ({ listRounds: mocks.rounds }));
vi.mock("@/lib/predict-paper.server", () => ({ writePaperRow: mocks.write }));
vi.mock("@/lib/predict-btc-context.server", () => ({ readBtcContext: async () => ({ observedAt: 1200, candleCloseAt: 1200, change60Pct: 1 }) }));
vi.mock("@/lib/predict-btc-flow.server", () => ({ readBtcFlow: async () => ({ observedAt: 1200, windowStartAt: 1140, windowEndAt: 1200, tradesComplete: true, takerBuyPct: 60 }) }));
vi.mock("@/lib/predict-btc-volume.server", () => ({ readBtcVolume: mocks.volume }));
import { watchPaperAuto } from "./watch.server";
let paused = false;
const updates: Record<string, unknown>[] = [];
const volume = (pct: number): BtcVolume => ({ observedAt: 1200, windowEndAt: 1200, volume24hBtc: 240, volumePrev24hBtc: 120,
  volume24hChangePct: pct, source: "coinbase-btc-usd", classifier: "btc-volume-v1" });
beforeEach(() => {
  vi.clearAllMocks(); vi.spyOn(Date, "now").mockReturnValue(1_200_000);
  paused = false; updates.length = 0;
  mocks.from.mockImplementation((table: string) => ({
    select: () => ({ eq: () => ({ eq: () => ({ lte: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }) }), order: () => ({ limit: async () => ({ data: [{ privy_user_id: "test", wallet: "test", enabled: true,
      budget_micro: 100000000, budget_reset_at: "2026-12-30", budget_alerted_at: null, open_plays: [], volume_paused: paused }], error: null }) }),
      in: () => ({ limit: async () => ({ data: [{ market_id: "round", points: [[1100, 6000, 4000], [1110, 4000, 6000]] }], error: null }) }) }),
    update: (value: Record<string, unknown>) => ({ eq: async () => {
      expect(table).toBe("predict_paper_auto"); updates.push(value);
      if (typeof value["volume_paused"] === "boolean") paused = value["volume_paused"];
      return { error: null };
    } }),
  }));
  mocks.rounds.mockResolvedValue([{ marketId: "round", downMarketId: "down", eventId: "event", asset: "BTC", window: "15m",
    openTime: 1000, closeTime: 1500, upPrice: 0.35, downPrice: 0.65, volume: 0 }]);
  mocks.rpc.mockImplementation(async (name: string) => ({ data: name === "predict_paper_auto_budget" ? [{ plays: 0, sales: 0, pnl_micro: 0 }] : null, error: null }));
  mocks.volume.mockResolvedValue(volume(75));
});
afterEach(() => vi.restoreAllMocks());
it.each([75, 112, 70, 60, null])("does not block a valid consensus at volume %s, even with a stored old brake", async (pct) => {
  paused = true;
  mocks.volume.mockResolvedValue(pct == null ? null : volume(pct));
  expect(await watchPaperAuto(0)).toMatchObject({ opened: 1, recording: true });
  expect(updates).toHaveLength(1);
  expect(updates[0]).toHaveProperty("open_plays");
  expect(updates[0]).not.toHaveProperty("volume_paused");
  expect(updates[0]).not.toHaveProperty("budget_micro");
  expect(mocks.rpc).toHaveBeenCalledWith("predict_round_log_append", expect.anything());
  if (pct != null) expect(mocks.rpc).toHaveBeenCalledWith("predict_round_btc_volume_append", expect.objectContaining({ p_volume: volume(pct) }));
});
