import { describe, expect, it } from "vitest";
import { buyAmountParam, presetBuyUsd } from "@/lib/coinbase-offramp.server";
describe("Coinbase preset amount", () => {
  it("defaults new accounts to $20 instead of $50", () => expect(presetBuyUsd()).toBe(20));
  it("uses the calculated missing amount rounded up", () => expect(presetBuyUsd(13.4)).toBe(14));
  it("asks for the full USDC to arrive on play purchases, charges on top", () => expect(buyAmountParam("USDC", 7, true)).toEqual({ presetCryptoAmount: "7" }));
  it("keeps vault and coin purchases priced in dollars paid", () => {
    expect(buyAmountParam("USDC", 9, false)).toEqual({ presetFiatAmount: "9" });
    expect(buyAmountParam("BTC", 10, true)).toEqual({ presetFiatAmount: "10" });
    expect(buyAmountParam("USDC", undefined, true)).toEqual({ presetFiatAmount: "20" });
  });
});
