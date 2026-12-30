import { beforeEach, afterEach, expect, it, vi } from "vitest";
import type { BtcFlow } from "@/lib/predict-btc-flow";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), flow: vi.fn(), rounds: vi.fn(), write: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc, from: mocks.from } }));
vi.mock("@/lib/predict.server", () => ({ listRounds: mocks.rounds }));
vi.mock("@/lib/predict-paper.server", () => ({ writePaperRow: mocks.write }));
vi.mock("@/lib/predict-btc-context.server", () => ({ readBtcContext: async () => null }));
vi.mock("@/lib/predict-btc-flow.server", () => ({ readBtcFlow: mocks.flow }));
vi.mock("@/lib/predict-btc-volume.server", () => ({ readBtcVolume: async () => null }));
import { watchPaperAuto } from "./watch.server";
const flow: BtcFlow = { observedAt: 1200, windowStartAt: 1140, windowEndAt: 1200, cvd60Btc: 2, takerBuyPct: 75, takerSellPct: 25,
  tradeCount: 2, tradesComplete: true, obi20Pct: 50, bookAt: 1200, source: "coinbase-btc-usd", classifier: "btc-flow-v1" };
const chain = (data: unknown) => ({ select: () => ({ order: () => ({ limit: async () => ({ data, error: null }) }), in: () => ({ limit: async () => ({ data: [], error: null }) }) }) });
beforeEach(() => {
  vi.clearAllMocks(); vi.spyOn(Date, "now").mockReturnValue(1_200_000);
  mocks.from.mockImplementation((name: string) => chain(name === "predict_round_logs" ? [] : [{ privy_user_id: "test", wallet: "test", enabled: true, budget_micro: 0, budget_reset_at: "2026-12-28", budget_alerted_at: "already", open_plays: [] }]));
  mocks.rounds.mockResolvedValue([ { marketId: "round", downMarketId: "down", eventId: "event", asset: "BTC", window: "15m", openTime: 1000, closeTime: 1900, upPrice: 0.35, downPrice: 0.65, volume: 0 } ]);
  mocks.rpc.mockResolvedValue({ data: null, error: null }); mocks.flow.mockResolvedValue(flow);
});
afterEach(() => vi.restoreAllMocks());
it("records flow once with exhausted budget without opening or writing plays", async () => {
  expect(await watchPaperAuto(0)).toMatchObject({ opened: 0, recording: true });
  expect(mocks.flow).toHaveBeenCalledTimes(1);
  expect(mocks.rpc).toHaveBeenCalledWith("predict_round_flow_append", { p_market: "round", p_flow: [flow] });
  expect(mocks.write).not.toHaveBeenCalled(); expect(mocks.from.mock.calls.filter(([name]) => name === "predict_paper_auto")).toHaveLength(1);
});
it("retains odds recording when flow fails", async () => {
  mocks.flow.mockRejectedValue(new Error("timeout")); await watchPaperAuto(0);
  expect(mocks.rpc).toHaveBeenCalledTimes(1);
  expect(mocks.rpc).toHaveBeenCalledWith("predict_round_log_append", expect.anything());
});
it("does not attach a snapshot observed after the round closed", async () => {
  mocks.flow.mockResolvedValue({ ...flow, observedAt: 1900 }); await watchPaperAuto(0);
  expect(mocks.rpc).toHaveBeenCalledTimes(1);
});