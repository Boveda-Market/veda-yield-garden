import { describe, expect, it, vi } from "vitest";
import { validateStrategyLegs } from "@/lib/strategy-validation";
import type { SimulationResult } from "@/lib/deposit-simulation";

const wallet = "93bF1K1dWMJseMuf15WLaNt1diVGACQ9gUFA7szsSbs7";
const valid = (): SimulationResult => ({ success: true, stage: "simulation", message: "", gross: "10", net: "10", fee: "0", sent: false, bytes: 1000, checks: { fee: true, position: true } });
describe("diagnostic combined deposit validation", () => {
  it("simulates 20 dollars as exactly 10 dollars into each vault", async () => {
    const simulate = vi.fn(async () => valid());
    const r = await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [], simulate);
    expect(simulate.mock.calls.map((call) => call)).toHaveLength(2);
    expect(simulate).toHaveBeenNthCalledWith(1, { wallet, vaultId: "btc", amount: "10" });
    expect(simulate).toHaveBeenNthCalledWith(2, { wallet, vaultId: "trump", amount: "10" });
    expect(r.every((leg) => leg.passed)).toBe(true);
  });
  it("checks TRUMP even when Bitcoin throws", async () => {
    const simulate = vi.fn().mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce(valid());
    expect(await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [], simulate)).toEqual([{ id: "btc", passed: false, reason: "simulation" }, { id: "trump", passed: true, reason: "verified" }]);
  });
  it("never treats missing budget or position checks as passed", async () => {
    const r = await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [], async () => ({ ...valid(), checks: { fee: true, position: false } }));
    expect(r.every((leg) => !leg.passed)).toBe(true);
  });
  it("rejects transactions exceeding the 1232 byte limit", async () => {
    const r = await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [], async () => ({ ...valid(), bytes: 1233 }));
    expect(r.every((leg) => !leg.passed)).toBe(true);
  });
  it("does not simulate a locked or out-of-range position", async () => {
    const simulate = vi.fn(async () => valid());
    const r = await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [{ vaultId: "btc", address: wallet, locked: true }], simulate);
    expect(r[0]).toEqual({ id: "btc", passed: false, reason: "position" });
    expect(simulate).toHaveBeenCalledTimes(1);
  });
  it("distinguishes insufficient operations reserve from a successful simulation", async () => {
    const r = await validateStrategyLegs(wallet, { btc: 10_000_000n, trump: 10_000_000n }, [], async () => ({ ...valid(), success: false, stage: "reserve" }));
    expect(r.map((leg) => leg.reason)).toEqual(["reserve", "reserve"]);
  });
});