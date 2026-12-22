import { describe, expect, it } from "vitest";
import { exitQualifies, isOutgoingTransfer, reactivationDue, trialOpen, TRIAL_REFUND_MICRO, type TxFacts } from "@/lib/activation-trial";

const DAY = 86_400_000, W = "wallet", T = "treasury", CB = "coinbase", X = "stranger";
const TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", BUDGET = "ComputeBudget111111111111111111111111111111";
const tx = (p: Partial<TxFacts>): TxFacts => ({ signature: "s", failed: false, signers: [W], programs: [BUDGET, TOKEN], tokenDeltas: [], nativeDeltas: [], ...p });
const allowed = new Set([T, CB]);

describe("90-day trial window", () => {
  it("refunds exactly the $5 first activation", () => expect(TRIAL_REFUND_MICRO).toBe(5_000_000n));
  it("is open on day 90", () => expect(trialOpen(0, 90 * DAY)).toBe(true));
  it("is closed after day 90", () => expect(trialOpen(0, 90 * DAY + 1)).toBe(false));
});

describe("leaving through Coinbase with the account at zero", () => {
  it("selling the whole balance with no vault open qualifies", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_000_000n, sellMicro: 40_000_000n })).toBe(true));
  it("a vault still open never qualifies", () => expect(exitQualifies({ openVaults: 1, balanceMicro: 40_000_000n, sellMicro: 40_000_000n })).toBe(false));
  it("a partial sale does not qualify", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_000_000n, sellMicro: 20_000_000n })).toBe(false));
  it("leaving even $1 behind is not a 100% exit", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_000_000n, sellMicro: 39_000_000n })).toBe(false));
  it("fractions of a cent that cannot be sold do not block it", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_123_456n, sellMicro: 40_120_000n })).toBe(true));
  it("the refunded $5 may be sold in the same exit", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_000_000n, sellMicro: 45_000_000n })).toBe(true));
  it("more than balance plus $5 cannot be sold", () => expect(exitQualifies({ openVaults: 0, balanceMicro: 40_000_000n, sellMicro: 45_000_001n })).toBe(false));
});

describe("coming back after the refund", () => {
  it("the next opening pays the $5 again", () => expect(reactivationDue("refunded", 1000, [500])).toBe(true));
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
