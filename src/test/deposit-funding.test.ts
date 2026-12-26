import { beforeEach, describe, expect, it } from "vitest";
import { beginCoinbaseDeposit, canContinueCoinbaseDeposit, coinbasePlayFunding, depositFunding, fundedDeposit, rememberCoinbaseDeposit, depositPortion } from "@/lib/deposit-funding";

beforeEach(() => sessionStorage.clear());
describe("Coinbase play cushion", () => {
  it("suggests $6 for a $5 play with no reserve missing, without changing the stake", () => {
    expect(coinbasePlayFunding(5_000_000n, 5_000_000n)).toEqual({ cushion: 1_000_000n, buy: 6_000_000n });
  });
  it("rounds the missing play plus reserve and cushion up to whole dollars", () => {
    expect(coinbasePlayFunding(5_250_000n, 5_000_000n)).toEqual({ cushion: 1_000_000n, buy: 7_000_000n });
  });
  it("buys only the shortfall plus cushion for the reported $4.54 balance", () => {
    expect(coinbasePlayFunding(5_000_000n - 4_540_000n, 5_000_000n).buy).toBe(2_000_000n);
  });
  it("adds nothing when funds already cover the play and reserve", () => {
    expect(coinbasePlayFunding(0n, 5_000_000n)).toEqual({ cushion: 0n, buy: 0n });
    expect(coinbasePlayFunding(-1n, 5_000_000n).buy).toBe(0n);
  });
  it.each([5_000_001n, 10_000_000n, 20_000_000n, 50_000_000n])("adds no cushion above the minimum stake (%s), even with a $5 shortfall", (stake) => {
    expect(coinbasePlayFunding(5_000_000n, stake)).toEqual({ cushion: 0n, buy: 5_000_000n });
  });
  it("still rounds the shortfall plus reserve upward for a larger play", () => {
    expect(coinbasePlayFunding(18_500_000n, 20_000_000n)).toEqual({ cushion: 0n, buy: 19_000_000n });
  });
});
describe("deposit percentages after the operations reserve", () => {
  it.each([[25n, 4_050_000n], [50n, 8_100_000n], [75n, 12_150_000n], [100n, 16_200_000n]])("picks %s percent without spending the $3.80 reserve", (pct, expected) => {
    expect(depositPortion(20_000_000n, 3_800_000n, pct)).toBe(expected);
    expect(expected + 3_800_000n).toBeLessThanOrEqual(20_000_000n);
  });
  it("uses the full balance when the reserve is already ready", () => {
    expect(depositPortion(20_000_000n, 0n, 100n)).toBe(20_000_000n);
  });
  it("does not borrow from reserve when there is no deposit room", () => {
    expect(depositPortion(590_000n, 3_800_000n, 100n)).toBe(0n);
  });
  it("caps deposit room after subtracting reserve and floors fractional micro-units", () => {
    expect(depositPortion(6_000_000_000n, 3_800_000n, 100n)).toBe(5_000_000_000n);
    expect(depositPortion(1_000_003n, 500_000n, 25n)).toBe(125_000n);
  });
});
describe("Coinbase deposit funding", () => {
  it("rounds the missing deposit plus reserve upward without an extra buffer", () => {
    expect(depositFunding(5_000_000n, 3_800_000n, 590_000n)).toEqual({ total: 8_800_000n, missing: 8_210_000n, buy: 9_000_000n });
  });
  it.each([[3_000_000n, 3_000_000n], [3_380_000n, 4_000_000n], [3_000_001n, 4_000_000n], [50_000_000n, 50_000_000n]])("rounds missing %s micro-dollars to %s without a percentage buffer", (missing, expected) => { expect(depositFunding(missing, 0n, 0n).buy).toBe(expected); });
  it("adds no cushion when the wallet already covers both amounts", () => { expect(depositFunding(5_000_000n, 0n, 6_000_000n).buy).toBe(0n); });
  it("only buys the missing amount, including reserve when the deposit itself is covered", () => { expect(depositFunding(10_000_000n, 3_800_000n, 10_000_000n).buy).toBe(4_000_000n); });
  it("never deposits above the chosen amount and leaves excess available", () => { expect(fundedDeposit(5_000_000n, 11_000_000n, 3_800_000n)).toBe(5_000_000n); });
  it("absorbs variable charges by lowering the deposit without buying again", () => { expect(fundedDeposit(5_000_000n, 8_500_000n, 3_800_000n)).toBe(4_700_000n); });
  it("cannot pay reserve when that would leave less than the minimum", () => { expect(fundedDeposit(5_000_000n, 4_299_999n, 3_800_000n)).toBeNull(); expect(fundedDeposit(5_000_000n, 4_300_000n, 3_800_000n)).toBe(500_000n); });
});
describe("same-tab continuation is not a repeat authorization", () => {
  it("starts at most once, including remounts and reloads", () => {
    rememberCoinbaseDeposit("account", "wallet", "btc", "5");
    expect(beginCoinbaseDeposit("account", "wallet", "btc", "5")).toBe(true);
    expect(beginCoinbaseDeposit("account", "wallet", "btc", "5")).toBe(false);
    expect(canContinueCoinbaseDeposit("account", "wallet", "btc", "5")).toBe(false);
  });
  it.each([[null, "wallet", "btc", "5"], ["another", "wallet", "btc", "5"], ["account", "another", "btc", "5"], ["account", "wallet", "trump", "5"], ["account", "wallet", "btc", "6"]])("rejects mismatched identity/wallet/vault/amount (%s, %s, %s, %s)", (owner, wallet, vault, amount) => {
    rememberCoinbaseDeposit("account", "wallet", "btc", "5");
    expect(beginCoinbaseDeposit(owner, wallet!, vault!, amount!)).toBe(false);
  });
});