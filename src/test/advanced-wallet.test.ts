import { describe, expect, it } from "vitest";
import { autopilotDisconnectAllowed, autopilotReminderDue, exactAutopilotPermission, showBeginnerGuides } from "@/lib/advanced-wallet";
import { AUTOPILOT_POLICY_ID, AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";

describe("advanced wallet rules", () => {
  it("shows beginner guides only for protected Google accounts", () => {
    expect(showBeginnerGuides(true, [{ type: "google_oauth" }])).toBe(true);
    expect(showBeginnerGuides(false, [{ type: "google_oauth" }])).toBe(false);
    expect(showBeginnerGuides(true, [{ type: "email" }])).toBe(false);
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