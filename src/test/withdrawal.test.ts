import { describe, expect, it } from "vitest";
import { withdrawalAmounts, withdrawalInput, prepareWithdrawalInput } from "@/lib/withdrawal";
import { FEE_WALLET } from "@/lib/fees";

describe("withdrawal rules", () => {
  it("keeps vault exits free at $10 and $110", () => {
    expect(withdrawalAmounts(10_000_000n).fee).toBe(0n);
    expect(withdrawalAmounts(110_000_000n)).toEqual({ gross: 110_000_000n, fee: 0n, net: 110_000_000n });
  });
  it("accepts supported wallets without a pilot allowlist and bounds reviewed integer amounts", () => {
    const input = { wallet: FEE_WALLET, position: FEE_WALLET, vaultId: "met", maximumFeeRaw: "10000", minimumNetRaw: "990000" };
    expect(prepareWithdrawalInput.safeParse(input).success).toBe(true);
    expect(prepareWithdrawalInput.safeParse({ ...input, maximumFeeRaw: "1".repeat(21) }).success).toBe(false);
  });
  it("does not accept negative proceeds", () => { expect(() => withdrawalAmounts(-1n)).toThrow(); });
  it("does not accept unvalidated Token-2022 vaults or execution overrides", () => {
    const input = { wallet: FEE_WALLET, position: FEE_WALLET, vaultId: "met" };
    expect(withdrawalInput.safeParse(input).success).toBe(true);
    expect(withdrawalInput.safeParse({ ...input, vaultId: "rwa" }).success).toBe(false);
    expect(withdrawalInput.safeParse({ ...input, send: true }).success).toBe(false);
  });
});
import { partialLiquidity as _pl, exitInput as _ei } from "@/lib/withdrawal";
describe("partial exit", () => {
  it("withdraws the chosen share of liquidity, floored", () => { expect(_pl(1001n, 50)).toBe(500n); expect(_pl(1000n, 100)).toBe(1000n); });
  it("defaults to full close and rejects 0%", () => {
    const base = { wallet: "GZ3wFmrMdXJAigwooa8GTginE6tLeTzgGLbXhgYTp7HR", position: "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1", vaultId: "met" as const };
    expect(_ei.parse(base).percent).toBe(100);
    expect(_ei.safeParse({ ...base, percent: 0 }).success).toBe(false);
  });
});

import { exitQuoteNeedsReview } from "@/lib/withdrawal";
import { readFileSync } from "node:fs";
describe("one re-review rule for every vault exit", () => {
  const reviewed = { maximumFeeRaw: "10000", minimumNetRaw: "1000000" };
  it("proceeds while the fee is within +1% (+1 unit) and the minimum within -1%", () => {
    expect(exitQuoteNeedsReview({ fee: 10_101n, net: 990_000n }, reviewed)).toBe(false);
    expect(exitQuoteNeedsReview({ fee: 0n, net: 2_000_000n }, reviewed)).toBe(false);
  });
  it("asks to review again just outside either bound", () => {
    expect(exitQuoteNeedsReview({ fee: 10_102n, net: 1_000_000n }, reviewed)).toBe(true);
    expect(exitQuoteNeedsReview({ fee: 10_000n, net: 989_999n }, reviewed)).toBe(true);
  });
  it("always asks when a reviewed cap is missing", () => {
    expect(exitQuoteNeedsReview({ fee: 0n, net: 1n }, { maximumFeeRaw: "1" })).toBe(true);
    expect(exitQuoteNeedsReview({ fee: 0n, net: 1n }, { minimumNetRaw: "1" })).toBe(true);
  });
  it("regular and range vaults both use the shared rule, with no private copy of the tolerance", () => {
    for (const file of ["src/lib/withdrawal.server.ts", "src/lib/dlmm.server.ts"]) {
      const source = readFileSync(file, "utf8");
      expect(source).toContain("exitQuoteNeedsReview(breakdown, options)");
      expect(source).not.toMatch(/minimumNetRaw\) \* 99n/);
    }
  });
});
