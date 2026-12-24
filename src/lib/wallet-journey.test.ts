import { describe, expect, it } from "vitest";
import { BITCOIN_START_AMOUNT, readWalletJourney, saveBitcoinAccessIntent, saveWalletJourney, WALLET_JOURNEY_KEY, WALLET_JOURNEY_MS } from "./wallet-journey";
import { peekPendingDeposit, savePendingDeposit } from "./resume-deposit";
const storage = () => {
  const map = new Map<string, string>();
  return { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); }, removeItem: (key: string) => { map.delete(key); } };
};
describe("connected visitor journey", () => {
  it("starts Bitcoin at the requested $10", () => { expect(BITCOIN_START_AMOUNT).toBe("10"); });
  it("direct Google access preserves the $10 Bitcoin draft without authorization", () => {
    const store = storage(); saveBitcoinAccessIntent(store, 100);
    expect(peekPendingDeposit(store, 101)).toMatchObject({ vaultId: "btc", amount: "10" });
    expect(readWalletJourney(store, 101)).toBe("deposit");
  });
  it("preserves an amount already chosen instead of replacing it with $10", () => {
    const store = storage(); savePendingDeposit({ vaultId: "btc", amount: "5" }, store, 100);
    saveBitcoinAccessIntent(store, 101);
    expect(peekPendingDeposit(store, 102)).toMatchObject({ vaultId: "btc", amount: "5" });
  });
  it("keeps the deposit handoff across login without any authorization", () => {
    const store = storage(); saveWalletJourney("deposit", store, 100);
    expect(readWalletJourney(store, 101)).toBe("deposit");
    expect(JSON.parse(store.getItem(WALLET_JOURNEY_KEY) ?? "null")).toEqual({ stage: "deposit", at: 100 });
  });
  it("expires after 30 minutes", () => {
    const store = storage(); saveWalletJourney("catalog", store, 100);
    expect(readWalletJourney(store, 100 + WALLET_JOURNEY_MS - 1)).toBe("catalog");
    expect(readWalletJourney(store, 100 + WALLET_JOURNEY_MS)).toBeNull();
    expect(store.getItem(WALLET_JOURNEY_KEY)).toBeNull();
  });
  it("rejects invalid and future handoffs", () => {
    const store = storage(); saveWalletJourney("catalog", store, 200);
    expect(readWalletJourney(store, 100)).toBeNull();
    store.setItem(WALLET_JOURNEY_KEY, '{"stage":"sign","at":100}');
    expect(readWalletJourney(store, 101)).toBeNull();
  });
});