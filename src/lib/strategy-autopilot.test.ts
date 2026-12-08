import { describe, expect, it } from "vitest";
import { strategyCompanion, strategyCompanionWorthIt, strategyCreditAvailable, strategyFeesMicro } from "./strategy-autopilot";
import type { ChainPosition } from "./solana-data";
import { feesToTokenSwapPlan } from "./dlmm";

const btc = { address: "btc", vaultId: "btc", outOfRange: true, locked: false } as ChainPosition;
const trump = { address: "trump", vaultId: "trump", outOfRange: false, locked: false } as ChainPosition;
const pairs = [{ btc: "btc", trump: "trump" }];
const since = "2026-12-08T12:00:00Z";
describe("Strategy cross-compound rules", () => {
  it("converts a $0.50 earned credit even when it is below 1% of the target capital", () => {
    expect(feesToTokenSwapPlan(50_000_000n, 50_500_000n, 50_000_000n, 50_000_000n, 1, true)).toEqual({ swapForY: false, amountIn: 500_000n });
    expect(feesToTokenSwapPlan(50_000_000n, 50_500_000n, 50_000_000n, 50_000_000n, 1).amountIn).toBe(0n);
  });
  it("leaves $0.499999 accumulated and includes exactly $0.50", () => {
    expect(strategyCompanionWorthIt(499_999n)).toBe(false);
    expect(strategyCompanionWorthIt(500_000n)).toBe(true);
  });
  it("values token + dollar fees without rounding below the minimum up", () => {
    expect(strategyFeesMicro(1n, 499_999n, "0.999999")).toBe(499_999n);
    expect(strategyFeesMicro(5_000_000n, 0n, "1e-1")).toBe(500_000n);
    expect(strategyFeesMicro(1_000n, 40_000n, "460")).toBe(500_000n);
  });
  it("Bitcoin receives TRUMP's fees only for an active registered pair", () => {
    expect(strategyCompanion(pairs, [btc, trump], "btc", new Set(), since, new Map())).toBe(trump);
    expect(strategyCompanion([], [btc, trump], "btc", new Set(), since, new Map())).toBeNull();
    expect(strategyCompanion(pairs, [btc], "btc", new Set(), since, new Map())).toBeNull();
  });
  it("TRUMP receives Bitcoin's fees when only TRUMP is out of range", () => {
    const b = { ...btc, outOfRange: false }, t = { ...trump, outOfRange: true };
    expect(strategyCompanion(pairs, [b, t], "trump", new Set(), since, new Map())).toBe(b);
  });
  it("does not cross fees if both need rebalance", () => {
    expect(strategyCompanion(pairs, [btc, { ...trump, outOfRange: true }], "btc", new Set(), since, new Map())).toBeNull();
  });
  it("does not steal from a first leg recentered in the same range episode", () => {
    expect(strategyCompanion(pairs, [btc, trump], "btc", new Set(), since, new Map([["trump", "2026-12-08T12:01:00Z"]]))).toBeNull();
  });
  it("pending or locked companions skip only the optional harvest", () => {
    expect(strategyCompanion(pairs, [btc, trump], "btc", new Set(["trump"]), since, new Map())).toBeNull();
    expect(strategyCompanion(pairs, [btc, { ...trump, locked: true }], "btc", new Set(), since, new Map())).toBeNull();
  });
  it("a $0.50 credit never includes the $20 previously available", () => {
    expect(strategyCreditAvailable(20_500_000n, 20_000_000n, 500_000n)).toBe(true);
    expect(strategyCreditAvailable(20_499_999n, 20_000_000n, 500_000n)).toBe(false);
    expect(strategyCreditAvailable(20_000_000n, 20_000_000n, 500_000n)).toBe(false);
  });
});