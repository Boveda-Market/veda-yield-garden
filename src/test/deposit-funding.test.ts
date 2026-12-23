import { beforeEach, describe, expect, it } from "vitest";
import { beginCoinbaseDeposit, canContinueCoinbaseDeposit, depositFunding, fundedDeposit, rememberCoinbaseDeposit } from "@/lib/deposit-funding";

beforeEach(() => sessionStorage.clear());
describe("Coinbase deposit funding", () => {
  it("quotes $5 plus $3.80 reserve less the existing $0.59, with a $2 cushion rounded up", () => {
    expect(depositFunding(5_000_000n, 3_800_000n, 590_000n)).toEqual({ total: 8_800_000n, missing: 8_210_000n, cushion: 2_000_000n, buy: 11_000_000n });
  });
  it("uses ten percent for larger shortfalls", () => { expect(depositFunding(50_000_000n, 0n, 0n).buy).toBe(55_000_000n); });
  it("adds no cushion when the wallet already covers both amounts", () => { expect(depositFunding(5_000_000n, 0n, 6_000_000n).buy).toBe(0n); });
  it("only buys the missing amount, including reserve when the deposit itself is covered", () => { expect(depositFunding(10_000_000n, 3_800_000n, 10_000_000n).buy).toBe(6_000_000n); });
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