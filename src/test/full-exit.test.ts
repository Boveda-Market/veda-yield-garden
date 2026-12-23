import { describe, expect, it } from "vitest";
import { exitReserveLamports, exitReserveValue, maxSellMicro, planFullExit, sellAmountText, EXIT_RESERVE_MAX_LAMPORTS } from "@/lib/full-exit";
import { withdrawFee } from "@/lib/fees";

const base = { openVaults: 0, usdcMicro: 9_530_000n, reserveMicro: 3_820_000n, refundMicro: 5_000_000n };

describe("Retirar todo a Coinbase", () => {
  it("is never available while a vault is open", () => expect(planFullExit({ ...base, openVaults: 1, sellMicro: 18_350_000n })).toEqual({ ok: false, reason: "vaults" }));
  it("sends dollars, reserve and the $5 refund in one order, with no fee inside the trial", () => {
    expect(maxSellMicro(18_350_000n, true)).toBe(18_350_000n);
    expect(planFullExit({ ...base, sellMicro: 18_350_000n })).toEqual({ ok: true, feeMicro: 0n, reservePayMicro: 3_820_000n, refundMicro: 5_000_000n, leftoverMicro: 0n });
  });
  it("takes the withdrawal fee out of the amount when there is no refund", () => {
    const available = 9_530_000n + 3_820_000n;
    const sell = maxSellMicro(available, false);
    expect(sell % 10_000n).toBe(0n);
    expect(sell + withdrawFee(sell)).toBeLessThanOrEqual(available);
    expect(sell + 10_000n + withdrawFee(sell + 10_000n)).toBeGreaterThan(available);
    const plan = planFullExit({ ...base, refundMicro: 0n, sellMicro: sell });
    expect(plan.ok && plan.feeMicro).toBe(withdrawFee(sell));
  });
  it("rounds the order down to cents so it never asks for more than there is", () => expect(maxSellMicro(18_356_789n, true)).toBe(18_350_000n));
  it("rejects an order that leaves money behind", () => expect(planFullExit({ ...base, sellMicro: 10_000_000n })).toEqual({ ok: false, reason: "changed" }));
  it("covers a small price move with a treasury top-up", () => {
    const plan = planFullExit({ ...base, reserveMicro: 3_750_000n, sellMicro: 18_350_000n });
    expect(plan).toEqual({ ok: true, feeMicro: 0n, reservePayMicro: 3_820_000n, refundMicro: 5_000_000n, leftoverMicro: 0n });
  });
  it("asks for a new order when the price moved too much", () => expect(planFullExit({ ...base, reserveMicro: 3_000_000n, sellMicro: 18_350_000n })).toEqual({ ok: false, reason: "changed" }));
  it("never pays more than the account has when there is no reserve", () => expect(planFullExit({ ...base, reserveMicro: 0n, sellMicro: 14_540_000n })).toEqual({ ok: false, reason: "changed" }));
  it("sells the whole reserve up to the cap", () => {
    expect(exitReserveLamports(64_133_236n)).toBe(64_133_236n);
    expect(exitReserveLamports(5_000_000_000n)).toBe(EXIT_RESERVE_MAX_LAMPORTS);
    expect(exitReserveLamports(100_500_000n)).toBe(99_500_000n);
  });
  it("values the reserve at market minus 1%", () => expect(exitReserveValue(4_000_000n)).toBe(3_960_000n));
  it("writes the order with two decimals", () => expect(sellAmountText(18_350_000n)).toBe("18.35"));
});
