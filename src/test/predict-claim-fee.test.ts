import { afterEach, describe, expect, it, vi } from "vitest";
import { predictClaimFee } from "@/lib/fees";
import { quoteSwap } from "@/lib/wallet-actions";

afterEach(() => vi.unstubAllGlobals());

describe("Double or Nothing prize conversion", () => {
  it("keeps the provider's full quoted payout without a platform deduction", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ outAmount: "20000000", otherAmountThreshold: "19900000", priceImpactPct: "0" }),
    })));
    const quote = await quoteSwap("JupUSD", "USDC", 20_000_000n, {
      feeUsdc: predictClaimFee(20_000_000n, 10_000_000n),
    });
    expect(quote.feeUsdc).toBe("0");
    expect(quote.outAmount).toBe("20000000");
    expect(quote.minimum).toBe("19900000");
  });
});