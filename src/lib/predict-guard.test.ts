import { describe, expect, it } from "vitest";
import { guardConfirms, guardDecision, guardEligible, guardLevels, guardRound, guardTrailFloor } from "@/lib/predict-guard";

const cost = 5_000_000n;
const base = { cost, shielded: false, armedAt: 0, now: 60_000, closeTime: 600, seconds: 300 };

describe("Protección de rebotes", () => {
  it("is limited to the two test accounts", () => {
    expect(guardEligible("packratagent@gmail.com")).toBe(true);
    expect(guardEligible(" LocBassman@gmail.com ")).toBe(true);
    expect(guardEligible("otra@example.com")).toBe(false);
    expect(guardEligible(null)).toBe(false);
  });
  it("applies only to 5 and 15 minute rounds", () => {
    expect(guardRound(300)).toBe(true); expect(guardRound(900)).toBe(true); expect(guardRound(14_400)).toBe(false);
  });
  it("activates at +20% and sets the approved -35% stop", () => {
    expect(guardLevels(cost)).toEqual({ shield: 6_000_000n, stop: 3_250_000n });
    expect(guardTrailFloor(cost, 5_999_999n)).toBeNull();
    expect(guardTrailFloor(cost, 6_000_000n)).toBe(5_600_000n);
  });
  it("lets a swing run past the former +35% target", () => {
    expect(guardDecision({ ...base, value: 6_750_000n }).action).toBeNull();
    expect(guardDecision({ ...base, value: 10_000_000n }).action).toBeNull();
  });
  it("waits 25 seconds, no longer cuts at -20%, and triggers at -35%", () => {
    expect(guardDecision({ ...base, now: 20_000, value: 3_250_000n }).action).toBeNull();
    expect(guardDecision({ ...base, value: 4_000_000n }).action).toBeNull();
    expect(guardDecision({ ...base, value: 3_250_001n }).action).toBeNull();
    expect(guardDecision({ ...base, now: 25_000, value: 3_250_000n }).action).toBe("stop");
  });
  it("retains 60% of the maximum profit: $7 -> $6.20, $8 -> $6.80", () => {
    const up = guardDecision({ ...base, value: 7_000_000n });
    expect(up).toEqual({ action: null, shielded: true, peak: 7_000_000n, floor: 6_200_000n });
    expect(guardDecision({ ...base, peak: up.peak, value: 6_200_000n }).action).toBe("trail");
    const higher = guardDecision({ ...base, peak: up.peak, value: 8_000_000n });
    expect(higher.floor).toBe(6_800_000n);
    const retreat = guardDecision({ ...base, peak: higher.peak, value: 6_800_001n });
    expect(retreat.floor).toBe(6_800_000n);
    expect(retreat.action).toBeNull();
    expect(guardDecision({ ...base, peak: higher.peak, value: 6_800_000n }).action).toBe("trail");
  });
  it("does not infer a new peak from the old break-even flag", () => {
    expect(guardDecision({ ...base, shielded: true, value: 5_000_000n }).action).toBeNull();
  });
  it("preserves the peak while paused but never closes in the final stretch", () => {
    expect(guardDecision({ ...base, now: 571_000, value: 3_000_000n }).action).toBeNull();
    expect(guardDecision({ ...base, seconds: 900, closeTime: 900, now: 781_000, peak: 8_000_000n, value: 6_800_000n }).action).toBeNull();
    expect(guardDecision({ ...base, value: null }).action).toBeNull();
    expect(guardDecision({ ...base, seconds: 14_400, value: 7_000_000n }).action).toBeNull();
  });
  it("never signs a fresh quote below the protected floor or -35% floor", () => {
    expect(guardConfirms("trail", cost, 6_200_000n, 6_200_000n)).toBe(true);
    expect(guardConfirms("trail", cost, 6_199_999n, 6_200_000n)).toBe(false);
    expect(guardConfirms("trail", cost, 6_200_000n)).toBe(false);
    expect(guardConfirms("stop", cost, 3_250_000n)).toBe(true);
    expect(guardConfirms("stop", cost, 3_249_999n)).toBe(false);
    expect(guardConfirms("stop", cost, 5_000_001n)).toBe(false);
    expect(guardConfirms("take", cost, 6_750_000n)).toBe(false);
    expect(guardConfirms("even", cost, 5_000_000n)).toBe(false);
    expect(guardConfirms("trail", cost, null, 6_200_000n)).toBe(false);
  });
});
