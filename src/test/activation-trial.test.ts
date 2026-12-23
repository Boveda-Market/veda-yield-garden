import { describe, expect, it } from "vitest";
import { isOutgoingTransfer, reactivationDue, trialOpen, TRIAL_REFUND_MICRO, type TxFacts } from "@/lib/activation-trial";

const DAY = 86_400_000, W = "wallet", T = "treasury", CB = "coinbase", X = "stranger";
const TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", BUDGET = "ComputeBudget111111111111111111111111111111";
const tx = (p: Partial<TxFacts>): TxFacts => ({ signature: "s", failed: false, signers: [W], programs: [BUDGET, TOKEN], tokenDeltas: [], nativeDeltas: [], ...p });
const allowed = new Set([T, CB]);

describe("withdrawn activation offer", () => {
  it("retains the historical $5 amount for unsettled liabilities", () => expect(TRIAL_REFUND_MICRO).toBe(5_000_000n));
  it("never offers a refund, including day 90", () => expect(trialOpen(0, 90 * DAY)).toBe(false));
  it("is closed after day 90", () => expect(trialOpen(0, 90 * DAY + 1)).toBe(false));
});

describe("coming back after the refund", () => {
  it("does not require refund-based reactivation", () => expect(reactivationDue("refunded", 1000, [500])).toBe(false));
  it("only once: a paid activation after the refund settles it", () => expect(reactivationDue("refunded", 1000, [500, 2000])).toBe(false));
  it("an account that never took the refund is not charged again", () => expect(reactivationDue("active", null, [500])).toBe(false));
});

describe("transfers out lose the refund", () => {
  it("dollars sent to another wallet count", () => expect(isOutgoingTransfer(tx({ tokenDeltas: [{ owner: W, mint: "usdc", delta: -10n }, { owner: X, mint: "usdc", delta: 10n }] }), W, allowed)).toBe(true));
  it("another coin sent out counts too", () => expect(isOutgoingTransfer(tx({ tokenDeltas: [{ owner: W, mint: "cbbtc", delta: -3n }, { owner: X, mint: "cbbtc", delta: 3n }] }), W, allowed)).toBe(true));
  it("SOL sent to another wallet counts", () => expect(isOutgoingTransfer(tx({ programs: ["11111111111111111111111111111111"], nativeDeltas: [{ account: W, delta: -20_000_000n }, { account: X, delta: 20_000_000n }] }), W, allowed)).toBe(true));
  it("a confirmed Coinbase sale does not count", () => expect(isOutgoingTransfer(tx({ tokenDeltas: [{ owner: W, mint: "usdc", delta: -10n }, { owner: CB, mint: "usdc", delta: 10n }] }), W, allowed)).toBe(false));
  it("paying the treasury (activation, fees) does not count", () => expect(isOutgoingTransfer(tx({ signers: [T, W], tokenDeltas: [{ owner: W, mint: "usdc", delta: -13n }, { owner: T, mint: "usdc", delta: 13n }], nativeDeltas: [{ account: W, delta: 65_000_000n }] }), W, allowed)).toBe(false));
  it("a vault deposit or swap is not a transfer", () => expect(isOutgoingTransfer(tx({ programs: [BUDGET, "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo"], tokenDeltas: [{ owner: W, mint: "usdc", delta: -10n }, { owner: "pool", mint: "usdc", delta: 10n }] }), W, allowed)).toBe(false));
  it("money received is not a transfer out", () => expect(isOutgoingTransfer(tx({ signers: [X], tokenDeltas: [{ owner: X, mint: "usdc", delta: -10n }, { owner: W, mint: "usdc", delta: 10n }] }), W, allowed)).toBe(false));
  it("a failed transaction is ignored", () => expect(isOutgoingTransfer(tx({ failed: true, tokenDeltas: [{ owner: W, mint: "usdc", delta: -10n }, { owner: X, mint: "usdc", delta: 10n }] }), W, allowed)).toBe(false));
});
