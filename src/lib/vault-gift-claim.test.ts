import { describe, expect, it } from "vitest";
import { giftClaimDeltasMatch, giftTreasuryFeeWithinAllowance, publicGiftState } from "@/lib/vault-gifts";

const ok = { friendMicro: 5_000_000n, custodyMicro: -5_000_000n, treasuryMicro: 0n, custodyLamports: -65_000_000n, friendLamports: 65_000_000n };
describe("gift claim", () => {
  it("accepts only the exact dollars and pre-paid reserve going to the friend for free", () => {
    expect(giftClaimDeltasMatch(5_000_000n, 65_000_000n, ok)).toBe(true);
    expect(giftClaimDeltasMatch(5_000_000n, 65_000_000n, { ...ok, friendMicro: 4_999_999n })).toBe(false);
    expect(giftClaimDeltasMatch(5_000_000n, 65_000_000n, { ...ok, treasuryMicro: 1n })).toBe(false);
    expect(giftClaimDeltasMatch(5_000_000n, 65_000_000n, { ...ok, friendLamports: 64_000_000n })).toBe(false);
  });
  it("never exposes internal states to link holders", () => {
    for (const s of ["awaiting_funding", "funding", "cancelling", "review"] as const) expect(publicGiftState(s)).toBe("unavailable");
    expect(publicGiftState("pending")).toBe("pending");
  });
});

describe("treasury network cost on claim", () => {
  it("accepts the real cost of a 3-signature claim with priority tip (25,000 lamports)", () => {
    expect(giftTreasuryFeeWithinAllowance(1_000_000n, 975_000n)).toBe(true);
  });
  it("rejects a claim that drains more than the allowance from the treasury", () => {
    expect(giftTreasuryFeeWithinAllowance(1_000_000n, 969_999n)).toBe(false);
  });
});
