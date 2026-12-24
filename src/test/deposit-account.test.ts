import { beforeEach, describe, expect, it } from "vitest";
import { DEPOSIT_ACCOUNT_KEY, PENDING_DEPOSIT_KEY, RESUME_KEY, discardCompletedDeposit, depositPausedInTab, pauseDepositInTab, peekPendingDeposit, peekResumeDeposit, savePendingDeposit, saveResumeDeposit, syncDepositAccount } from "@/lib/resume-deposit";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";
import { publishSession } from "@/lib/session-host";
import type { BovedaSession } from "@/hooks/use-boveda-session";

beforeEach(() => { localStorage.clear(); syncDepositAccount(null); });
describe("deposit drafts belong to the account that started them", () => {
  it("keeps a genuine pending deposit and pause when the same account reloads", () => {
    syncDepositAccount("account-a"); saveResumeDeposit({ vaultId: "btc", amount: "20", baseline: "0" }); saveWalletJourney("deposit"); pauseDepositInTab("btc");
    syncDepositAccount("account-a");
    expect(peekResumeDeposit()).toMatchObject({ owner: "account-a", amount: "20", baseline: "0" });
    expect(depositPausedInTab("btc")).toBe(true); expect(readWalletJourney()).toBe("deposit");
  });
  it("does not give account B the pending deposit or tour from account A", () => {
    syncDepositAccount("account-a"); savePendingDeposit({ vaultId: "btc", amount: "20" }); saveResumeDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit"); pauseDepositInTab("btc");
    syncDepositAccount("account-b");
    expect(peekPendingDeposit()).toBeNull(); expect(peekResumeDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull(); expect(depositPausedInTab("btc")).toBe(false);
    syncDepositAccount("account-a"); expect(peekPendingDeposit()).toBeNull();
  });
  it("clears account-owned drafts on real sign-out", () => {
    syncDepositAccount("account-a"); savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    syncDepositAccount(null);
    expect(localStorage.getItem(DEPOSIT_ACCOUNT_KEY)).toBeNull(); expect(peekPendingDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
  });
  it("discards the old unowned mobile reminder rather than assigning it to the next account", () => {
    for (const key of [PENDING_DEPOSIT_KEY, RESUME_KEY]) localStorage.setItem(key, JSON.stringify({ vaultId: "btc", amount: "20", at: Date.now() }));
    saveWalletJourney("deposit"); syncDepositAccount("account-b");
    expect(peekPendingDeposit()).toBeNull(); expect(peekResumeDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
  });
  it("preserves a newly picked visitor deposit through Google access, then binds it only to that account", () => {
    savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit"); syncDepositAccount(null); syncDepositAccount("account-a", undefined, Date.now());
    expect(peekPendingDeposit()).toMatchObject({ owner: "account-a", amount: "20" }); expect(readWalletJourney()).toBe("deposit");
    syncDepositAccount("account-b"); expect(peekPendingDeposit()).toBeNull();
  });
  it("does not give an existing account the visitor tour deposit after signing out and back in", () => {
    syncDepositAccount("locbassman"); syncDepositAccount(null);
    savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit"); pauseDepositInTab("btc");
    syncDepositAccount("locbassman", undefined, Date.now() - 86_400_000);
    expect(peekPendingDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull(); expect(depositPausedInTab("btc")).toBe(false);
  });
  it.each([null, NaN, Infinity])("does not adopt a visitor draft without a reliable creation time (%s)", (createdAt) => {
    savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    syncDepositAccount("account-a", undefined, createdAt);
    expect(peekPendingDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
  });
  it("passes the secure provider creation time through the shared session engine", () => {
    const at = Date.now() - 1000;
    savePendingDeposit({ vaultId: "btc", amount: "20" }, localStorage, at);
    publishSession({ sessionKnown: true, authenticated: true, userId: "new-account", accountCreatedAt: at + 500 } as BovedaSession);
    expect(peekPendingDeposit()).toMatchObject({ owner: "new-account", amount: "20" });
  });
  it("keeps a new registration when the device clock is behind the account provider", () => {
    const at = Date.now();
    savePendingDeposit({ vaultId: "btc", amount: "20" }, localStorage, at); saveWalletJourney("deposit");
    syncDepositAccount("new-account", localStorage, at + 5000);
    expect(peekPendingDeposit()).toMatchObject({ owner: "new-account", amount: "20" });
    expect(readWalletJourney()).toBe("deposit");
  });
  it("does not erase the pending deposit while the secure session is still loading", () => {
    const value = { sessionKnown: true, authenticated: true, userId: "account-a" } as BovedaSession;
    publishSession(value); savePendingDeposit({ vaultId: "btc", amount: "20" });
    publishSession({ ...value, sessionKnown: false, authenticated: false, userId: null });
    publishSession({ ...value, authenticated: false, userId: null }, false); // a stalled UI is not a confirmed sign-out
    publishSession(null);
    expect(peekPendingDeposit()).toMatchObject({ owner: "account-a" });
    publishSession({ ...value, authenticated: false, userId: null }); expect(peekPendingDeposit()).toBeNull();
  });
});
describe("finished first deposits are reconciled without touching funds", () => {
  it("discards the first-deposit reminder after the selected vault is already open", () => {
    syncDepositAccount("account-a"); savePendingDeposit({ vaultId: "btc", amount: "20" }); saveWalletJourney("deposit");
    expect(discardCompletedDeposit(["btc"], true)).toBe(true);
    expect(peekPendingDeposit()).toBeNull(); expect(readWalletJourney()).toBeNull();
  });
  it("does not conclude completion from an incomplete positions read or a different vault", () => {
    syncDepositAccount("account-a"); savePendingDeposit({ vaultId: "btc", amount: "20" });
    expect(discardCompletedDeposit(["btc"], false)).toBe(false); expect(discardCompletedDeposit(["trump"], true)).toBe(false);
    expect(peekPendingDeposit()).not.toBeNull();
  });
  it.each([{ position: "existing-position" }, { migrate: true }])("preserves intentional additional deposits and migrations (%j)", (extra) => {
    syncDepositAccount("account-a"); saveResumeDeposit({ vaultId: "btc", amount: "20", ...extra });
    expect(discardCompletedDeposit(["btc"], true)).toBe(false); expect(peekResumeDeposit()).not.toBeNull();
  });
});
