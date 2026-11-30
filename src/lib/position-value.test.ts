import { describe, expect, it } from "vitest";
import { changeOverDaysUsd, estimateUsd, formatUsd } from "./position-value";

describe("estimateUsd", () => {
  it("values tokens at price plus USDC", () => expect(estimateUsd("0.5", "10", 100)).toBe(60));
  it("is unavailable without a price", () => expect(estimateUsd("0.5", "10", null)).toBeNull());
  it("is unavailable without token amounts", () => expect(estimateUsd(null, "10", 100)).toBeNull());
  it("formats tiny values", () => expect(formatUsd(0.004)).toBe("<$0.01"));
});

describe("7/30-day market changes", () => {
  const day = 86_400_000, now = 1_800_000_000_000;
  it.each([7, 30] as const)("uses the closest completed close for %i days", (days) => {
    const cutoff = now - days * day;
    expect(changeOverDaysUsd("2", 120, [{ t: cutoff - 2 * day, c: 90 }, { t: cutoff - day, c: 100 }], days, now)).toBe(40);
  });
  it.each([7, 30] as const)("allows a missing daily close within 48 hours for %i days", (days) => {
    expect(changeOverDaysUsd("2", 120, [{ t: now - (days + 3) * day, c: 100 }], days, now)).toBe(40);
  });
  it("rejects a close older than the 48-hour tolerance", () => {
    expect(changeOverDaysUsd("2", 120, [{ t: now - 10 * day - 1, c: 100 }], 7, now)).toBeNull();
  });
  it("never substitutes a younger pool's first candle for 30-day history", () => {
    expect(changeOverDaysUsd("2", 120, [{ t: now - 10 * day, c: 100 }], 30, now)).toBeNull();
  });
  it("never uses an unfinished close or fabricates missing history", () => {
    expect(changeOverDaysUsd("2", 120, [{ t: now - 7 * day + 1, c: 100 }], 7, now)).toBeNull();
    expect(changeOverDaysUsd("2", 120, undefined, 30, now)).toBeNull();
  });
});
