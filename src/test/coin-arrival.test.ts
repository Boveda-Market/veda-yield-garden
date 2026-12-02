import { describe, expect, it } from "vitest";
import { coinAfterCharge, coinChargeWithBuffer, parseIntent, showArrivalCard, VAULT_ONLY_COINS } from "@/lib/coin-arrival";

const now = 1_800_000_000_000;
const intent = { at: now, done: [] as ("btc" | "trump")[] };

describe("coin arrival card", () => {
  it("needs the in-app Coinbase flow", () => { expect(showArrivalCard(null, "btc", 1000n, false)).toBe(false); });
  it("shows when the coin arrived and that vault was never opened", () => { expect(showArrivalCard(intent, "btc", 1000n, false)).toBe(true); });
  it("hides with no detected balance", () => { expect(showArrivalCard(intent, "btc", 0n, false)).toBe(false); });
  it("hides once the vault has a position", () => { expect(showArrivalCard(intent, "trump", 5n, true)).toBe(false); });
  it("completing Bitcoin keeps the TRUMP guide", () => {
    const after = { at: now, done: ["btc" as const] };
    expect(showArrivalCard(after, "btc", 1000n, false)).toBe(false);
    expect(showArrivalCard(after, "trump", 1000n, false)).toBe(true);
  });
  it("intent expires after 30 days", () => {
    expect(parseIntent(JSON.stringify({ at: now, done: [] }), now + 29 * 86_400_000)).not.toBeNull();
    expect(parseIntent(JSON.stringify({ at: now, done: [] }), now + 31 * 86_400_000)).toBeNull();
  });
});

describe("coin charge", () => {
  it("adds a 1.5% buffer rounded up", () => { expect(coinChargeWithBuffer(10_000n)).toBe(10_150n); expect(coinChargeWithBuffer(1n)).toBe(2n); });
  it("takes the charge from the same coin", () => { expect(coinAfterCharge(100n, 30n)).toBe(70n); expect(coinAfterCharge(20n, 30n)).toBe(0n); });
  it("cbBTC and TRUMP are the guided coins: they count in the total but never get their own balance button", () => { expect(VAULT_ONLY_COINS).toEqual(["cbBTC", "TRUMP"]); });
});
