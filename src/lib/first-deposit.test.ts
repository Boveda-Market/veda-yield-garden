import { describe, expect, it } from "vitest";
import { FIRST_DEPOSIT_DEFAULT, firstDepositTotal } from "./first-deposit";
describe("first deposit", () => {
  it("suggests $50", () => expect(FIRST_DEPOSIT_DEFAULT).toBe("50"));
  it("$50 deposit + $4.65 reserve asks Coinbase for $54.65", () => expect(firstDepositTotal(50_000_000n, 4_650_000n)).toBe(54_650_000n));
  it("nothing extra when the reserve is already there", () => expect(firstDepositTotal(50_000_000n, 0n)).toBe(50_000_000n));
});
