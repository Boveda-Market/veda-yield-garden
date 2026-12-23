import { describe, expect, it } from "vitest";
import { canCancelGift, giftCancellationDeltasMatch, giftFundingDeltasMatch, giftQuoteBreakdown, giftReserveLamports, newVaultGiftClaimToken, parseGiftAmount, protectedGiftReserveMicro, shouldReleaseGiftFunding } from "@/lib/vault-gifts";

 describe("vault gift rules", () => {
  it("accepts exactly $5 and rejects smaller gifts", () => {
    expect(parseGiftAmount("5")).toBe(5_000_000n);
    expect(parseGiftAmount("5.000000")).toBe(5_000_000n);
    expect(() => parseGiftAmount("4.999999")).toThrow("mínimo");
  });

  it("caps gifts at $5,000 and rejects excessive precision", () => {
    expect(parseGiftAmount("5000")).toBe(5_000_000_000n);
    expect(() => parseGiftAmount("5000.000001")).toThrow("máximo");
    expect(() => parseGiftAmount("5.0000001")).toThrow("válido");
  });

  it("sets aside exactly 0.065 native SOL for a range-vault gift", () => {
    expect(giftReserveLamports("btc")).toBe(65_000_000n);
    expect(giftReserveLamports("trump")).toBe(65_000_000n);
    expect(() => giftReserveLamports("sol")).toThrow("no está disponible");
  });

  it("charges only the normal reserve price (market + 10% + $0.25), never an activation fee", () => {
    const quote = giftQuoteBreakdown(10_000_000n, 9_500_000n);
    expect(quote.reserveChargeMicro).toBe(10_700_000n);
    expect(quote.activationFeeMicro).toBe(0n);
    expect(quote.totalMicro).toBe(20_700_000n);
  });

  it("allows cancellation only while a confirmed gift is waiting to be claimed", () => {
    expect(canCancelGift("pending")).toBe(true);
    for (const status of ["awaiting_funding", "funding", "claiming", "cancelling", "claimed", "cancelled", "review"] as const) expect(canCancelGift(status)).toBe(false);
  });

  it("requires the exact atomic funding deltas before marking a gift as pending", () => {
    const exact = { senderMicro: -19_985_000n, custodyMicro: 10_000_000n, treasuryMicro: 9_985_000n, custodyLamports: 65_000_000n };
    expect(giftFundingDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, exact)).toBe(true);
    expect(giftFundingDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, { ...exact, treasuryMicro: 9_984_999n })).toBe(false);
    expect(giftFundingDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, { ...exact, custodyLamports: 64_999_999n })).toBe(false);
  });

  it("refunds the whole principal and reserve charge, and returns the native reserve on cancellation", () => {
    const exact = { senderMicro: 19_985_000n, custodyMicro: -10_000_000n, treasuryMicro: -9_985_000n, custodyLamports: -65_000_000n };
    expect(giftCancellationDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, exact)).toBe(true);
    expect(giftCancellationDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, { ...exact, senderMicro: 10_000_000n })).toBe(false);
    expect(giftCancellationDeltasMatch(10_000_000n, 9_985_000n, 65_000_000n, { ...exact, custodyLamports: 0n })).toBe(false);
  });

  it("creates long, URL-safe, unique claim tokens", () => {
    const a = newVaultGiftClaimToken(), b = newVaultGiftClaimToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(b).not.toBe(a);
  });

  it("protects cancellation refunds from treasury self-refills, including ambiguous receipts", () => {
    expect(protectedGiftReserveMicro([
      { status: "funding", reserve_charge_micro: "25" },
      { status: "pending", reserve_charge_micro: "100" },
      { status: "cancelling", reserve_charge_micro: "200" },
      { status: "claiming", reserve_charge_micro: "50" },
      { status: "review", reserve_charge_micro: "400" },
      { status: "awaiting_funding", reserve_charge_micro: "800" },
      { status: "claimed", reserve_charge_micro: "1600" },
      { status: "cancelled", reserve_charge_micro: "3200" },
    ])).toBe(775n);
  });

  it("releases expired unbroadcast funding without releasing a live or observed transaction", () => {
    const base = { hasSignature: true, updatedAt: new Date(1_000_000).toISOString(), transactionFound: false, transactionFailed: false, blockhashValid: false, currentHeight: 200, lastValidBlockHeight: 100, now: 1_000_000 };
    expect(shouldReleaseGiftFunding(base)).toBe(true);
    expect(shouldReleaseGiftFunding({ ...base, blockhashValid: true })).toBe(false);
    expect(shouldReleaseGiftFunding({ ...base, currentHeight: 100 })).toBe(false);
    expect(shouldReleaseGiftFunding({ ...base, transactionFound: true })).toBe(false);
    expect(shouldReleaseGiftFunding({ ...base, transactionFound: true, transactionFailed: true })).toBe(true);
  });

  it("releases only stale preparations that never received a signed transaction", () => {
    const base = { hasSignature: false, updatedAt: new Date(0).toISOString(), transactionFound: false, transactionFailed: false, blockhashValid: false, currentHeight: 200, lastValidBlockHeight: 100 };
    expect(shouldReleaseGiftFunding({ ...base, now: 10 * 60_000 })).toBe(true);
    expect(shouldReleaseGiftFunding({ ...base, now: 10 * 60_000 - 1 })).toBe(false);
  });
});
