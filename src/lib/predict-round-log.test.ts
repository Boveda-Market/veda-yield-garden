import { describe, expect, it } from "vitest";
import type { LiveRound } from "@/lib/predict";
import { observeRounds, type RoundLog } from "./predict-round-log";

const round = (over: Partial<LiveRound> = {}): LiveRound => ({ eventId: "POLY-1", asset: "BTC", window: "5m", openTime: 1000, closeTime: 1300, marketId: "POLY-1-0", downMarketId: "POLY-1-1", upPrice: 0.5, downPrice: 0.51, volume: 10, ...over });

describe("silent round record", () => {
  it("keeps a reading only when the odds moved", () => {
    const logs = new Map<string, RoundLog>();
    observeRounds(logs, [round()], 1_010_000);
    observeRounds(logs, [round()], 1_015_000);
    observeRounds(logs, [round({ upPrice: 0.62, downPrice: 0.39, volume: 25 })], 1_020_000);
    expect(logs.get("POLY-1-0")).toMatchObject({ asset: "BTC", window: "5m", volume: 25, points: [[1010, 5000, 5100], [1020, 6200, 3900]] });
  });
  it("records Bitcoin rounds of 5 min, 15 min and 4 h, and nothing else", () => {
    const logs = new Map<string, RoundLog>();
    observeRounds(logs, [round(), round({ marketId: "b", window: "15m" }), round({ marketId: "c", window: "4h" }), round({ marketId: "d", asset: "ETH" })], 1_010_000);
    expect([...logs.keys()]).toEqual(["POLY-1-0", "b", "c"]);
  });
  it("skips rounds without both percentages or already over", () => {
    const logs = new Map<string, RoundLog>();
    observeRounds(logs, [round({ upPrice: null }), round({ marketId: "late" })], 1_300_000);
    expect(logs.size).toBe(0);
  });
});
