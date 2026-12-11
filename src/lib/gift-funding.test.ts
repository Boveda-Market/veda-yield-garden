import { describe, expect, it } from "vitest";
import { giftFundingShortfall } from "./gift-funding";

describe("gift funding budget", () => {
  it("requires the full $8.96 for a $5 gift plus $3.96 reserve when no dollars are available", () => {
    expect(giftFundingShortfall(8_960_000n, 0n)).toBe(8_960_000n);
  });
  it("requests only the missing $0.96 when $8 are available", () => {
    expect(giftFundingShortfall(8_960_000n, 8_000_000n)).toBe(960_000n);
  });
  it("permits sending at the exact total and above it", () => {
    expect(giftFundingShortfall(8_960_000n, 8_960_000n)).toBe(0n);
    expect(giftFundingShortfall(8_960_000n, 10_000_000n)).toBe(0n);
  });
  it("does not treat unknown funds or a missing quote as sufficient", () => {
    expect(giftFundingShortfall(8_960_000n, null)).toBeNull();
    expect(giftFundingShortfall(null, 10_000_000n)).toBeNull();
  });
});