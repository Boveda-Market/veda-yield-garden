import { describe, expect, it } from "vitest";
import { strategyPhase } from "@/components/strategy-progress";
import type { StrategyJournal } from "@/lib/strategy-flow";

const j = (btc: string, trump: string) => ({ version: 1, wallet: "x", at: 0, charge: "0", steps: [
  { id: "reserve", state: "confirmed", amount: "0" }, { id: "btc-center", state: "confirmed", amount: "0" }, { id: "btc", state: btc, amount: "1" },
  { id: "trump-center", state: "confirmed", amount: "0" }, { id: "trump", state: trump, amount: "1" },
] }) as unknown as StrategyJournal;

describe("strategyPhase", () => {
  it("never marks a leg done until it is confirmed", () => {
    expect(strategyPhase(j("pending", "ready")).done).toEqual({ btc: false, trump: false });
    expect(strategyPhase(j("confirmed", "pending")).done).toEqual({ btc: true, trump: false });
  });
  it("only moves forward as steps confirm", () => {
    const seq = [strategyPhase(null), strategyPhase(j("ready", "ready")), strategyPhase(j("pending", "ready")), strategyPhase(j("confirmed", "pending")), strategyPhase(j("confirmed", "confirmed"))].map((p) => p.pct);
    expect([...seq].sort((a, b) => a - b)).toEqual(seq);
    expect(seq.at(-1)).toBeLessThan(100);
  });
});
