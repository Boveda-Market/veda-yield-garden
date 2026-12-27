import { describe, expect, it } from "vitest";
import { guardConfirms, guardDecision, guardEligible, guardLevels, guardRound } from "@/lib/predict-guard";

const cost = 5_000_000n;
const base = { cost, shielded: false, armedAt: 0, now: 60_000, closeTime: 600, seconds: 300 };

describe("Protección equilibrada", () => {
  it("is limited to the two test accounts", () => {
    expect(guardEligible("packratagent@gmail.com")).toBe(true);
    expect(guardEligible(" LocBassman@gmail.com ")).toBe(true);
    expect(guardEligible("otra@example.com")).toBe(false);
    expect(guardEligible(null)).toBe(false);
  });
  it("applies only to 5 and 15 minute rounds", () => {
    expect(guardRound(300)).toBe(true); expect(guardRound(900)).toBe(true); expect(guardRound(14_400)).toBe(false);
  });
  it("uses +35%, +25% and -20% of a $5 play", () => {
    expect(guardLevels(cost)).toEqual({ target: 6_750_000n, shield: 6_250_000n, stop: 4_000_000n });
  });
  it("takes profit at the target, even inside the first seconds", () => {
    expect(guardDecision({ ...base, now: 5_000, value: 6_750_000n }).action).toBe("take");
    expect(guardDecision({ ...base, value: 6_740_000n }).action).toBe(null);
  });
  it("waits out the first 25 seconds before cutting a loss", () => {
    expect(guardDecision({ ...base, now: 20_000, value: 3_900_000n }).action).toBe(null);
    expect(guardDecision({ ...base, now: 25_000, value: 4_000_000n }).action).toBe("stop");
    expect(guardDecision({ ...base, value: 4_010_000n }).action).toBe(null);
  });
  it("moves the stop to break-even after +25%", () => {
    const up = guardDecision({ ...base, value: 6_250_000n });
    expect(up).toEqual({ action: null, shielded: true });
    expect(guardDecision({ ...base, shielded: true, value: 5_000_000n }).action).toBe("even");
    expect(guardDecision({ ...base, shielded: true, value: 5_200_000n }).action).toBe(null);
  });
  it("pauses in the last stretch and without a sell value", () => {
    expect(guardDecision({ ...base, now: 571_000, value: 3_000_000n }).action).toBe(null);
    expect(guardDecision({ ...base, seconds: 900, closeTime: 900, now: 781_000, value: 7_000_000n }).action).toBe(null);
    expect(guardDecision({ ...base, value: null }).action).toBe(null);
    expect(guardDecision({ ...base, seconds: 14_400, value: 7_000_000n }).action).toBe(null);
  });
  it("signs only when the real bids pay inside the rule's band", () => {
    expect(guardConfirms("take", cost, 6_500_000n)).toBe(true);
    expect(guardConfirms("take", cost, 6_490_000n)).toBe(false);
    expect(guardConfirms("stop", cost, 3_250_000n)).toBe(true);
    expect(guardConfirms("stop", cost, 3_240_000n)).toBe(false);
    expect(guardConfirms("stop", cost, 4_100_000n)).toBe(false);
    expect(guardConfirms("even", cost, 4_750_000n)).toBe(true);
    expect(guardConfirms("even", cost, 4_700_000n)).toBe(false);
    expect(guardConfirms("take", cost, null)).toBe(false);
  });
});
