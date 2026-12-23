import { firstDepositTotal } from "@/lib/first-deposit";

export type UserSimulatorStage = "visitor" | "tour" | "catalog" | "funding" | "waiting" | "review" | "success";
export type UserSimulatorState = {
  stage: UserSimulatorStage;
  tourStep: number;
  account: boolean;
  autopilot: boolean;
  amountMicro: bigint;
  balanceMicro: bigint;
};
export type UserSimulatorAction =
  | { type: "start-tour" }
  | { type: "close-tour" }
  | { type: "tour-next" }
  | { type: "tour-back" }
  | { type: "google" }
  | { type: "amount"; amountMicro: bigint }
  | { type: "authorize-autopilot" }
  | { type: "continue-funding" }
  | { type: "funds-arrived" }
  | { type: "authorize-deposit" }
  | { type: "reset" };

export const USER_SIMULATOR_PRESETS = [20_000_000n, 50_000_000n, 100_000_000n, 250_000_000n] as const;
export const USER_SIMULATOR_TOUR_STEPS = 3;
export const initialUserSimulator = (): UserSimulatorState => ({ stage: "visitor", tourStep: 0, account: false, autopilot: false, amountMicro: 20_000_000n, balanceMicro: 0n });
/** Illustrative operations reserve for the operator preview (a $4.00 reserve at 10% + $0.25); real quotes come from the live server price. */
export const SIMULATOR_RESERVE_MICRO = 4_650_000n;
export const simulatorFundingTotal = (amountMicro: bigint) => firstDepositTotal(amountMicro, SIMULATOR_RESERVE_MICRO);

/** Pure operator-preview journey. Transitions describe a simulation only: no session, signature, purchase or chain transaction exists. */
export function userSimulatorTransition(state: UserSimulatorState, action: UserSimulatorAction): UserSimulatorState {
  if (action.type === "reset") return initialUserSimulator();
  switch (action.type) {
    case "start-tour": return state.stage === "visitor" ? { ...state, stage: "tour", tourStep: 0 } : state;
    case "close-tour": return state.stage === "tour" ? { ...state, stage: "visitor", tourStep: 0 } : state;
    case "tour-next":
      if (state.stage !== "tour") return state;
      return state.tourStep + 1 >= USER_SIMULATOR_TOUR_STEPS ? { ...state, stage: "catalog", tourStep: 0 } : { ...state, tourStep: state.tourStep + 1 };
    case "tour-back": return state.stage === "tour" ? { ...state, tourStep: Math.max(0, state.tourStep - 1) } : state;
    case "google": return state.stage === "visitor" || state.stage === "catalog" ? { ...state, stage: "funding", account: true } : state;
    case "amount": return state.stage === "funding" && USER_SIMULATOR_PRESETS.includes(action.amountMicro as (typeof USER_SIMULATOR_PRESETS)[number]) ? { ...state, amountMicro: action.amountMicro } : state;
    case "authorize-autopilot": return state.stage === "funding" ? { ...state, autopilot: true } : state;
    case "continue-funding": return state.stage === "funding" && state.autopilot ? { ...state, stage: "waiting" } : state;
    case "funds-arrived": return state.stage === "waiting" ? { ...state, stage: "review", balanceMicro: simulatorFundingTotal(state.amountMicro) } : state;
    case "authorize-deposit": return state.stage === "review" ? { ...state, stage: "success", balanceMicro: 0n } : state;
  }
}
