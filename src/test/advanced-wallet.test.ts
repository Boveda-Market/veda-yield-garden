import { describe, expect, it } from "vitest";
import { autopilotDisconnectAllowed, autopilotReminderDue, exactAutopilotPermission, showBeginnerGuides } from "@/lib/advanced-wallet";
import { AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";

describe("advanced wallet rules", () => {
  it("shows beginner guides only for protected Google accounts", () => {
    expect(showBeginnerGuides(true, [{ type: "google_oauth" }])).toBe(true);
    expect(showBeginnerGuides(false, [{ type: "google_oauth" }])).toBe(false);
    expect(showBeginnerGuides(true, [{ type: "email" }])).toBe(true);
    expect(showBeginnerGuides(false, [{ type: "wallet" }])).toBe(false);
  });
  it("allows key disconnection for external wallets, never an off switch for Google beginners", () => {
    expect(autopilotDisconnectAllowed(false, true)).toBe(false);
    expect(autopilotDisconnectAllowed(undefined, true)).toBe(false);
    expect(autopilotDisconnectAllowed(true, true)).toBe(true);
    expect(autopilotDisconnectAllowed(true, false)).toBe(false);
  });
  it("offers benefits every 10 logins only without authorization", () => {
    expect(autopilotReminderDue(10, false)).toBe(true);
    expect(autopilotReminderDue(20, false)).toBe(true);
    expect(autopilotReminderDue(9, false)).toBe(false);
    expect(autopilotReminderDue(0, false)).toBe(false);
    expect(autopilotReminderDue(10, true)).toBe(false);
    expect(autopilotReminderDue(NaN, false)).toBe(false);
  });
  it("requires the exact delegated signer and rebalance policy", () => {
    const permission = { signer_id: AUTOPILOT_SIGNER_ID, override_policy_ids: [AUTOPILOT_POLICY_ID] };
    expect(exactAutopilotPermission([permission], AUTOPILOT_SIGNER_ID, AUTOPILOT_POLICY_ID)).toBe(true);
    expect(exactAutopilotPermission([{ ...permission, signer_id: "other" }], AUTOPILOT_SIGNER_ID, AUTOPILOT_POLICY_ID)).toBe(false);
    expect(exactAutopilotPermission([{ ...permission, override_policy_ids: [] }], AUTOPILOT_SIGNER_ID, AUTOPILOT_POLICY_ID)).toBe(false);
    expect(exactAutopilotPermission([{ ...permission, override_policy_ids: [AUTOPILOT_POLICY_ID, "other"] }], AUTOPILOT_SIGNER_ID, AUTOPILOT_POLICY_ID)).toBe(false);
  });
});
import { advancedSetup, advancedSetupPending } from "@/lib/advanced-wallet";
import { sessionWalletAddress } from "@/lib/session-wallet";

describe("own-wallet accounts activate before depositing", () => {
  const W = "Ext11111111111111111111111111111111111111111";
  const ext = { type: "wallet", address: W, embedded: false, imported: false };
  const key = { type: "wallet", address: W, embedded: true, imported: true };
  const email = { type: "email", address: "a@b.co", embedded: false, imported: false };
  it("asks for the key and the email when the person came in with only a wallet", () => {
    expect(advancedSetup(W, [ext])).toEqual({ needsKey: true, needsEmail: true });
    expect(advancedSetupPending(advancedSetup(W, [ext]))).toBe(true);
  });
  it("still asks for the missing step when only one is done", () => {
    expect(advancedSetup(W, [ext, key])).toEqual({ needsKey: false, needsEmail: true });
    expect(advancedSetup(W, [ext, email])).toEqual({ needsKey: true, needsEmail: false });
  });
  it("lets the person deposit once the key is connected and the email linked", () => {
    expect(advancedSetupPending(advancedSetup(W, [ext, key, email]))).toBe(false);
    expect(advancedSetupPending(advancedSetup(W, [key, email]))).toBe(false);
  });
  it("never asks Google or email accounts with a protected wallet", () => {
    const own = { type: "wallet", address: "Own", embedded: true, imported: false };
    expect(advancedSetup("Own", [{ ...email, type: "google_oauth" }, own])).toBeNull();
    expect(advancedSetup("Own", [email, own, ext])).toBeNull();
    expect(advancedSetup(null, [ext])).toBeNull();
  });
  it("keeps the same wallet after linking an email, even with an older spare wallet", () => {
    const linked = [
      { type: "email" },
      { type: "wallet", chainType: "solana", walletClientType: "privy", address: "Spare" },
      { type: "wallet", chainType: "solana", walletClientType: "phantom", address: W },
      { type: "wallet", chainType: "solana", walletClientType: "privy", address: W, imported: true },
    ];
    expect(sessionWalletAddress([], true, linked)).toBe(W);
  });
  it("exempts the owner wallet 8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91 from linking an email", () => {
    const ownerWallet = "8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91";
    const ownerExt = { type: "wallet", address: ownerWallet, embedded: false, imported: false };
    const ownerKey = { type: "wallet", address: ownerWallet, embedded: true, imported: true };
    expect(advancedSetup(ownerWallet, [ownerExt])).toEqual({ needsKey: true, needsEmail: false });
    expect(advancedSetupPending(advancedSetup(ownerWallet, [ownerExt]))).toBe(true);
    expect(advancedSetup(ownerWallet, [ownerExt, ownerKey])).toEqual({ needsKey: false, needsEmail: false });
    expect(advancedSetupPending(advancedSetup(ownerWallet, [ownerExt, ownerKey]))).toBe(false);
  });
});
