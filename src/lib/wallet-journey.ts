import { FIRST_DEPOSIT_DEFAULT } from "@/lib/first-deposit";
import { clearPendingDeposit, clearResumeDeposit, peekPendingDeposit, peekResumeDeposit, resumeDepositInTab, savePendingDeposit } from "@/lib/resume-deposit";
import { readStrategyJournal } from "@/lib/strategy-flow";

/** Display-only handoff between tours. Never stores a session, quote or permission. */
export const WALLET_JOURNEY_KEY = "boveda:wallet-journey:v1";
export const WALLET_JOURNEY_MS = 24 * 60 * 60_000;
export const BITCOIN_START_AMOUNT = FIRST_DEPOSIT_DEFAULT;
export type JourneyStage = "catalog" | "deposit";
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const browserStore = (): Store => {
  try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; }
};
export function saveWalletJourney(stage: JourneyStage, store: Store = browserStore(), now = Date.now()) {
  try { store.setItem(WALLET_JOURNEY_KEY, JSON.stringify({ stage, at: now })); } catch { /* guidance is optional */ }
}
/** Direct Google access from Billetera: retain only the default Bitcoin product intent for the normal post-login host. */
export function saveBitcoinAccessIntent(store: Store = browserStore(), now = Date.now()) {
  if (!peekPendingDeposit(store, now) && !peekResumeDeposit(store, now)) savePendingDeposit({ vaultId: "btc", amount: BITCOIN_START_AMOUNT }, store, now);
  saveWalletJourney("deposit", store, now);
}

/** Explicit activation replaces only display drafts; an existing operation journal must be reconciled first. */
export function startFreshBitcoinDeposit(wallet: string, store: Store = browserStore(), now = Date.now()): boolean {
  if (readStrategyJournal(wallet, store, now)) return false;
  clearResumeDeposit(store);
  clearPendingDeposit(store);
  clearWalletJourney(store);
  resumeDepositInTab();
  savePendingDeposit({ vaultId: "btc", amount: BITCOIN_START_AMOUNT }, store, now);
  return true;
}

export function clearWalletJourney(store: Pick<Storage, "removeItem"> = browserStore()) {
  try { store.removeItem(WALLET_JOURNEY_KEY); } catch { /* optional storage */ }
}
export function readWalletJourney(store: Store = browserStore(), now = Date.now()): JourneyStage | null {
  try {
    const raw = store.getItem(WALLET_JOURNEY_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value === "object" && value !== null && "stage" in value && "at" in value &&
      (value.stage === "catalog" || value.stage === "deposit") && typeof value.at === "number" &&
      Number.isFinite(value.at) && value.at <= now && now - value.at < WALLET_JOURNEY_MS) return value.stage;
  } catch { /* malformed drafts are discarded */ }
  clearWalletJourney(store);
  return null;
}