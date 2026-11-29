import { describe, expect, it } from "vitest";
import { STRATEGY_LIVE_ENABLED, strategyBudget, strategyActivationFees, strategyReserveTarget, strategyMarketIndex, strategyPilotState } from "@/lib/strategies";

describe("fixed 50/50 deposits", () => {
  it("enables the owner-authorized combined live deposit trial", () => { expect(STRATEGY_LIVE_ENABLED).toBe(true); });
  it("splits 50 dollars into 25 dollars in each vault", () => { const b = strategyBudget("50", 0n, 50_000_000n); expect(b?.btc).toBe(25_000_000n); expect(b?.net).toBe(50_000_000n); });
  it("deducts shared charges before splitting when paid from the same budget", () => { const b = strategyBudget("50", 7_000_000n, 50_000_000n); expect(b?.btc).toBe(21_500_000n); expect(b?.total).toBe(50_000_000n); });
  it("keeps the 25/25 deposits when extra dollars cover the charge", () => { const b = strategyBudget("50", 7_000_000n, 57_000_000n); expect(b?.btc).toBe(25_000_000n); expect(b?.total).toBe(57_000_000n); });
  it("never makes one half larger to absorb an indivisible micro-dollar", () => { const b = strategyBudget("50.000001", 0n, 50_000_001n); expect(b?.btc).toBe(25_000_000n); expect(b?.remainder).toBe(1n); });
  it("requires the existing 0.50 dollar minimum in both vaults", () => { expect(strategyBudget("0.999999", 0n, 1_000_000n)).toBeNull(); expect(strategyBudget("1", 0n, 1_000_000n)?.btc).toBe(500_000n); });
  it("splits 50 dollars 70/30 into 35 Bitcoin and 15 TRUMP", () => { const b = strategyBudget("50", 0n, 50_000_000n, 70); expect(b?.btc).toBe(35_000_000n); expect(b?.trump).toBe(15_000_000n); });
  it("splits 20 dollars 30/70 into 6 Bitcoin and 14 TRUMP", () => { const b = strategyBudget("20", 0n, 20_000_000n, 30); expect(b?.btc).toBe(6_000_000n); expect(b?.trump).toBe(14_000_000n); });
  it("splits 20 dollars 60/40 into 12 Bitcoin and 8 TRUMP", () => { const b = strategyBudget("20", 0n, 20_000_000n, 60); expect(b?.btc).toBe(12_000_000n); expect(b?.trump).toBe(8_000_000n); });
  it("rejects a split that leaves one vault under 0.50 dollars", () => { expect(strategyBudget("1.5", 0n, 1_500_000n, 70)).toBeNull(); });
  it("rejects percentages outside the offered options", () => { expect(strategyBudget("20", 0n, 20_000_000n, 90)).toBeNull(); });
  it("rejects more than 5,000 dollars and amounts above balance", () => { expect(strategyBudget("5000.000001", 0n, 6_000_000_000n)).toBeNull(); expect(strategyBudget("50", 0n, 49_000_000n)).toBeNull(); });
  it("never charges the 5 dollar account activation twice", () => { expect(strategyActivationFees(false, [], ["bitcoin", "trump"])).toBe(7_000_000n); });
  it("reopening both vaults has no activation fee", () => { expect(strategyActivationFees(false, ["bitcoin", "trump"], ["bitcoin", "trump"])).toBe(0n); });
  it("opening only one new vault for an existing account costs 2 dollars", () => { expect(strategyActivationFees(true, ["bitcoin"], ["bitcoin", "trump"])).toBe(2_000_000n); });
  it("budgets reserve for both new positions instead of just one", () => { expect(strategyReserveTarget([])).toBe(130_000_000n); expect(strategyReserveTarget(["btc", "trump"])).toBe(30_000_000n); });
});
describe("market reference separated from personal gains", () => {
  it("uses equal initial weights: Bitcoin +20%, TRUMP -10% gives +5%", () => { expect(strategyMarketIndex([{ t: 1, c: 100, v: 0 }, { t: 2, c: 120, v: 0 }], [{ t: 1, c: 10, v: 0 }, { t: 2, c: 9, v: 0 }])).toEqual([{ t: 1, v: 100 }, { t: 2, v: 105 }]); });
  it("does not fabricate a line if one asset has no data", () => { expect(strategyMarketIndex([{ t: 1, c: 100, v: 0 }], [])).toEqual([]); });
  it("uses only exact common timestamps and refuses invalid prices", () => { expect(strategyMarketIndex([{ t: 1, c: 1, v: 0 }, { t: 2, c: 2, v: 0 }, { t: 3, c: 3, v: 0 }], [{ t: 1, c: 1, v: 0 }, { t: 2, c: NaN, v: 0 }, { t: 3, c: 1, v: 0 }])).toEqual([{ t: 1, v: 100 }, { t: 3, v: 200 }]); });
});
describe("green light requires actual service and permission", () => {
  it("is active only with a verified enabled permission and active service", () => { expect(strategyPilotState({ available: true, verified: true, enabled: true, serviceOn: true })).toBe("active"); });
  it("never shows active when the operator paused the service", () => { expect(strategyPilotState({ available: true, verified: true, enabled: true, serviceOn: false })).toBe("paused"); });
  it("never shows active with unknown or missing permission", () => { expect(strategyPilotState({ available: true, verified: false, enabled: true, serviceOn: true })).toBe("checking"); expect(strategyPilotState({ available: true, verified: true, enabled: false, serviceOn: true })).toBe("preparing"); });
});
