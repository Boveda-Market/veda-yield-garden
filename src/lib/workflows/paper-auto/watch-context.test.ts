import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BtcContext } from "@/lib/predict-btc-context";
import type { BtcVolume } from "@/lib/predict-btc-volume";
import type { LiveRound } from "@/lib/predict";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), reference: vi.fn(), volume: vi.fn(), rounds: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/predict-btc-flow.server", () => ({ readBtcFlow: async () => null }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock("@/lib/predict.server", () => ({ listRounds: mocks.rounds }));
vi.mock("@/lib/predict-paper.server", () => ({ writePaperRow: mocks.write }));
vi.mock("@/lib/predict-btc-context.server", () => ({ readBtcContext: mocks.reference }));
vi.mock("@/lib/predict-btc-volume.server", () => ({ readBtcVolume: mocks.volume }));
import { watchPaperAuto } from "./watch.server";

const reference: BtcContext = { observedAt: 1200, candleCloseAt: 1200, priceUsd: 10000, change5Pct: 0, change15Pct: 0, range15Pct: 0, efficiency15: 0, regime: "lateral", source: "coinbase-btc-usd", classifier: "btc-regime-v1" };
const round: LiveRound = { marketId: "round", downMarketId: "down", eventId: "event", asset: "BTC", window: "15m", openTime: 1000, closeTime: 1900, upPrice: 0.35, downPrice: 0.65, volume: 0 };
const chain = (data: unknown) => ({ select: () => ({ order: () => ({ limit: async () => ({ data, error: null }) }), in: () => ({ limit: async () => ({ data: [], error: null }) }) }) });
const setAccounts = (rows: unknown[]) => mocks.from.mockImplementation((name: string) => chain(name === "predict_round_logs" ? [] : rows));
beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(1_200_000);
  vi.clearAllMocks();
  // An exhausted account continues recording, but must not open anything or alter budget.
  setAccounts([{ privy_user_id: "test", wallet: "test", enabled: true, budget_alerted_at: "already", budget_micro: 0, budget_reset_at: "2026-12-28", open_plays: [] }]);
  mocks.rpc.mockResolvedValue({ data: null, error: null });
  mocks.reference.mockResolvedValue(reference);
  mocks.volume.mockResolvedValue(null);
  mocks.rounds.mockResolvedValue([round]);
});
afterEach(() => vi.restoreAllMocks());
describe("silent Bitcoin context in automatic watch", () => {
  it("stores odds and context with exhausted budget and opens no play", async () => {
    expect(await watchPaperAuto(0)).toMatchObject({ accounts: 0, opened: 0, closed: 0, recording: true });
    expect(mocks.reference).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("predict_round_log_append", expect.objectContaining({ p_market: "round" }));
    expect(mocks.rpc).toHaveBeenCalledWith("predict_round_btc_append", { p_market: "round", p_context: [reference] });
    expect(mocks.write).not.toHaveBeenCalled();
    expect(mocks.from.mock.calls.filter(([name]) => name === "predict_paper_auto")).toHaveLength(1);
  });
  it("still stores odds when the reference is unavailable", async () => {
    mocks.reference.mockResolvedValue(null);
    await watchPaperAuto(0);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("predict_round_log_append", expect.anything());
  });
  it("stores the 24h volume reference once for the round", async () => {
    const volume: BtcVolume = { observedAt: 1200, windowEndAt: 1200, volume24hBtc: 240, volumePrev24hBtc: 120, volume24hChangePct: 100, source: "coinbase-btc-usd", classifier: "btc-volume-v1" };
    mocks.volume.mockResolvedValue(volume);
    await watchPaperAuto(0);
    expect(mocks.volume).toHaveBeenCalledTimes(1);
    expect(mocks.rpc).toHaveBeenCalledWith("predict_round_btc_volume_append", { p_market: "round", p_volume: volume });
  });
  it("does not request any Bitcoin reference when automatic recording is off", async () => {
    setAccounts([]);
    expect(await watchPaperAuto(0)).toMatchObject({ recording: false, opened: 0 });
    expect(mocks.reference).not.toHaveBeenCalled();
    expect(mocks.volume).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
