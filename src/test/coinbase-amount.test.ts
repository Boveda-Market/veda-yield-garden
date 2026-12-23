import { expect, it } from "vitest";
import { coinbaseAmountUnits, coinbasePortion, maxCoinbaseAmount } from "@/lib/coinbase-amount";
import { withdrawFee } from "@/lib/fees";

it("maximum covers both the chosen dollar amount and the normal withdrawal fee", () => {
  expect(maxCoinbaseAmount(4_997_000n)).toBe(4_870_000n);
  expect(4_870_000n + withdrawFee(4_870_000n)).toBe(4_991_750n);
  expect(4_880_000n + withdrawFee(4_880_000n)).toBeGreaterThan(4_997_000n);
});
it("maximum accounts for fee drops at every tier threshold", () => {
  for (const amount of [100_000_000n, 500_000_000n, 2_500_000_000n]) {
    const balance = amount + withdrawFee(amount);
    expect(maxCoinbaseAmount(balance)).toBe(amount);
    const lower = maxCoinbaseAmount(balance - 1n);
    expect(lower).toBeLessThan(amount);
    expect(lower + withdrawFee(lower)).toBeLessThanOrEqual(balance - 1n);
  }
});
it("25% and 50% use the affordable maximum, floored to cents", () => {
  expect(coinbasePortion(4_870_000n, 25)).toBe("1.21");
  expect(coinbasePortion(4_870_000n, 50)).toBe("2.43");
  expect(coinbasePortion(4_870_000n, 100)).toBe("4.87");
});
it("rejects invalid precision and does not invent spendable dollars", () => {
  expect(maxCoinbaseAmount(0n)).toBe(0n);
  expect(maxCoinbaseAmount(9_000n)).toBe(0n);
  for (const value of ["", "0", "-1", "1e2", "4.999", "4,99", "NaN"]) expect(coinbaseAmountUnits(value)).toBeNull();
  expect(coinbaseAmountUnits("4.87")).toBe(4_870_000n);
});