import { describe, expect, it } from "vitest";
import { initialTestAccount, isTestAccount, showTestVaultWelcome, testAccountTransition, testAmounts } from "@/lib/test-account";

describe("private test account", () => {
  it("shows the vault welcome for packratagent whenever verified positions are empty, independently of funds or prior use", () => {
    const session = { authenticated: true, userId: "privy-test", security: { email: "packratagent@gmail.com" } };
    expect(showTestVaultWelcome(session, 0, true)).toBe(true);
    expect(showTestVaultWelcome(session, 1, true)).toBe(false);
    expect(showTestVaultWelcome(session, 2, true)).toBe(false);
    expect(showTestVaultWelcome(session, 0, false)).toBe(false);
    expect(showTestVaultWelcome({ ...session, authenticated: false }, 0, true)).toBe(false);
    expect(showTestVaultWelcome({ ...session, security: { email: "someone@gmail.com" } }, 0, true)).toBe(false);
    expect(showTestVaultWelcome(null, 0, true)).toBe(false);
  });
  it("requires the authenticated designated account, not a label or visitor", () => {
    expect(isTestAccount({ authenticated: true, userId: "privy-test", security: { email: "packratagent@gmail.com" } })).toBe(true);
    expect(isTestAccount({ authenticated: false, userId: "privy-test", security: { email: "packratagent@gmail.com" } })).toBe(false);
    expect(isTestAccount({ authenticated: true, userId: "other", security: { email: "someone@gmail.com" } })).toBe(false);
    expect(isTestAccount({ authenticated: true, userId: "other" })).toBe(false);
    expect(isTestAccount(null)).toBe(false);
  });
  it("starts and resets with zero fictitious funds and no pilot permission", () => {
    const start = initialTestAccount();
    expect(start.available).toBe(0n); expect(start.invested).toBe(0n); expect(start.pilot).toBe(false);
    expect(testAccountTransition({ ...start, available: 100_000_000n, pilot: true }, { type: "reset" })).toEqual(start);
  });
  it("requires consent and review before a $20 simulated deposit", () => {
    let s = testAccountTransition(initialTestAccount(), { type: "open", operation: "deposit" });
    expect(testAccountTransition(s, { type: "continue" }).stage).toBe("amount");
    s = testAccountTransition(s, { type: "accept" });
    s = testAccountTransition(s, { type: "continue" });
    s = testAccountTransition(s, { type: "fund" });
    expect(s.available).toBe(20_000_000n); expect(s.invested).toBe(0n);
    expect(testAccountTransition(s, { type: "complete" })).toEqual(s);
    s = testAccountTransition(s, { type: "confirm" });
    s = testAccountTransition(s, { type: "complete" });
    expect(s.available).toBe(0n); expect(s.invested).toBe(20_000_000n); expect(s.stage).toBe("receipt");
    expect(testAccountTransition(s, { type: "complete" })).toEqual(s);
  });
  it("never lets simulated sends overdraw the balance", () => {
    const s = testAccountTransition(initialTestAccount(), { type: "open", operation: "send" });
    expect(testAccountTransition(s, { type: "continue" })).toEqual(s);
  });
  it("keeps the $20–$5,000 deposit limits", () => {
    const s = testAccountTransition(initialTestAccount(), { type: "open", operation: "deposit" });
    expect(testAccountTransition(s, { type: "amount", amount: 19_999_999n })).toEqual(s);
    expect(testAccountTransition(s, { type: "amount", amount: 5_000_000_001n })).toEqual(s);
    expect(testAccountTransition(s, { type: "amount", amount: 5_000_000_000n }).amount).toBe(5_000_000_000n);
  });
  it("keeps vault exits free and deducts 2.5% from a $20 external withdrawal", () => {
    expect(testAmounts("exit", 20_000_000n)).toEqual({ gross: 20_000_000n, fee: 0n, net: 20_000_000n });
    expect(testAmounts("withdraw", 20_000_000n)).toEqual({ gross: 20_000_000n, fee: 500_000n, net: 19_500_000n });
  });
  it("retains history only until reset", () => {
    let s = testAccountTransition({ ...initialTestAccount(), available: 20_000_000n }, { type: "open", operation: "send" });
    for (const type of ["continue", "confirm", "complete"] as const) s = testAccountTransition(s, { type });
    expect(s.available).toBe(0n); expect(s.history).toEqual([{ operation: "send", amount: 20_000_000n }]);
    expect(testAccountTransition(s, { type: "reset" }).history).toEqual([]);
  });
});