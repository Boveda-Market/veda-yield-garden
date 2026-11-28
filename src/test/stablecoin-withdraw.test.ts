import { describe, expect, it } from "vitest";
import { compatibleAddress, dollarUnits, hasProviderDeposit, providerAmountAllowed, PYUSD_PAIR, quoteFresh, withdrawalAmounts, withdrawalOutcome } from "@/lib/stablecoin-withdraw";

describe("Stablecoin withdrawals", () => {
  it("sends USDC to PYUSD on the same verified network", () => {
    expect(PYUSD_PAIR).toEqual({ depositCoin: "usdc", depositNetwork: "solana", settleCoin: "pyusd", settleNetwork: "solana" });
  });
  it("deducts the existing withdrawal tier from gross dollars, not on top", () => {
    expect(withdrawalAmounts("25")).toEqual({ gross: 25_000_000n, fee: 500_000n, net: 24_500_000n });
    expect(withdrawalAmounts("100")).toEqual({ gross: 100_000_000n, fee: 1_250_000n, net: 98_750_000n });
  });
  it("checks the actual provider minimum against net funds", () => {
    expect(providerAmountAllowed("9.8", "9.996151", "28595.990544")).toBe(false);
    expect(providerAmountAllowed("24.5", "9.996151", "28595.990544")).toBe(true);
    expect(providerAmountAllowed("30000", "9.996151", "28595.990544")).toBe(false);
  });
  it("does not treat a refund in progress as returned dollars", () => {
    expect(withdrawalOutcome("refund")).toBeNull();
    expect(withdrawalOutcome("refunding")).toBeNull();
    expect(withdrawalOutcome("refunded")).toBe("refunded");
    expect(withdrawalOutcome("settled")).toBe("settled");
  });
  it("blocks zero, excessive and malformed amounts", () => {
    expect(dollarUnits("0")).toBeNull();
    expect(dollarUnits("5000.000001")).toBeNull();
    expect(dollarUnits("5000")).toBe(5_000_000_000n);
    expect(dollarUnits("1.0000001")).toBeNull();
  });
  it("rejects payment handles and addresses on incompatible networks", () => {
    expect(compatibleAddress("@angel")).toBe(false);
    expect(compatibleAddress("angel@example.com")).toBe(false);
    expect(compatibleAddress("0x1111111111111111111111111111111111111111")).toBe(false);
    expect(compatibleAddress("7eAb9SwyxdZj6jr88pMAnGAG41iPgMNa67xGT377zFT7")).toBe(true);
  });
  it("never treats an unfunded order as a provider deposit", () => {
    expect(hasProviderDeposit("waiting")).toBe(false);
    expect(hasProviderDeposit("expired")).toBe(false);
    expect(hasProviderDeposit("settling")).toBe(true);
  });
  it("requires a fresh quote with time remaining for preparation", () => {
    const now = Date.parse("2026-11-28T12:00:00Z");
    expect(quoteFresh("2026-11-28T12:00:14Z", now)).toBe(false);
    expect(quoteFresh("2026-11-28T12:01:00Z", now)).toBe(true);
    expect(quoteFresh("invalid", now)).toBe(false);
  });
});