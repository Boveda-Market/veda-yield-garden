import { describe, expect, it } from "vitest";
import { initialUserSimulator, simulatorFundingTotal, USER_SIMULATOR_TOUR_STEPS, userSimulatorTransition, type UserSimulatorState } from "@/lib/user-simulator";

const run = (state: UserSimulatorState, actions: Parameters<typeof userSimulatorTransition>[1][]) => actions.reduce(userSimulatorTransition, state);

describe("operator-only new-user simulator", () => {
  it("opens Bitcoin funding immediately after simulated Google with $20 retained", () => {
    const state = run(initialUserSimulator(), [{ type: "google" }]);
    expect(state).toMatchObject({ stage: "funding", account: true, autopilot: false, amountMicro: 20_000_000n, balanceMicro: 0n });
  });
  it("walks the complete tour before reaching the Bitcoin card", () => {
    let state = userSimulatorTransition(initialUserSimulator(), { type: "start-tour" });
    for (let i = 0; i < USER_SIMULATOR_TOUR_STEPS; i++) state = userSimulatorTransition(state, { type: "tour-next" });
    expect(state.stage).toBe("catalog");
    expect(state.account).toBe(false);
  });
  it("cannot reach funding instructions before explicit Autopilot authorization", () => {
    const funding = userSimulatorTransition(initialUserSimulator(), { type: "google" });
    expect(userSimulatorTransition(funding, { type: "continue-funding" })).toEqual(funding);
    const authorized = userSimulatorTransition(funding, { type: "authorize-autopilot" });
    expect(userSimulatorTransition(authorized, { type: "continue-funding" }).stage).toBe("waiting");
  });
  it("shows $24.65 only after simulated arrival, then $20 in the vault after explicit review", () => {
    const review = run(initialUserSimulator(), [{ type: "google" }, { type: "authorize-autopilot" }, { type: "continue-funding" }, { type: "funds-arrived" }]);
    expect(review).toMatchObject({ stage: "review", balanceMicro: 24_650_000n });
    expect(simulatorFundingTotal(review.amountMicro)).toBe(24_650_000n);
    const success = userSimulatorTransition(review, { type: "authorize-deposit" });
    expect(success).toMatchObject({ stage: "success", balanceMicro: 0n, amountMicro: 20_000_000n });
  });
  it("reset removes account, permission, balance, amount changes and progress", () => {
    const changed = run(initialUserSimulator(), [{ type: "google" }, { type: "amount", amountMicro: 250_000_000n }, { type: "authorize-autopilot" }, { type: "continue-funding" }, { type: "funds-arrived" }]);
    expect(userSimulatorTransition(changed, { type: "reset" })).toEqual(initialUserSimulator());
  });
});
