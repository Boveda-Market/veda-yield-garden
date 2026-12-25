import { describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ read: vi.fn(), options: null as { queryFn: () => Promise<unknown> } | null }));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: { queryFn: () => Promise<unknown> }) => { state.options = options; return {}; } }));
vi.mock("@/lib/predict.functions", () => ({ getLiveRounds: state.read }));
import { useLiveRounds } from "./predict-rounds-query";

describe("shared live round reads", () => {
  it("rejects a failed read so the cache retains its last successful data", async () => {
    state.read.mockResolvedValue({ success: false, rounds: [] });
    useLiveRounds();
    await expect(state.options!.queryFn()).rejects.toThrow("rounds unavailable");
  });
  it("accepts a successful empty read between rounds", async () => {
    state.read.mockResolvedValue({ success: true, rounds: [] });
    useLiveRounds();
    await expect(state.options!.queryFn()).resolves.toEqual([]);
  });
});