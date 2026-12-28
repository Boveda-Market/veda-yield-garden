import { decimalToUnits, unitsToDecimal } from "@/lib/onboarding";

/** Remembers an unfinished vault deposit or Doble o Nada play while the person buys dollars at Coinbase, so it reopens on return. */
export const RESUME_KEY = "boveda:resume-deposit";
export const RESUME_PLAY_KEY = "boveda:resume-play";
export const RESUME_MAX_MS = 30 * 60_000;
/** Reminder of where the person was (24 h), never a saved price, signature or authorization: the quote is always recalculated live. */
export const DEPOSIT_RESUME_MAX_MS = 24 * 60 * 60_000;
/** Funding return reminder for Doble o Nada (24 h) so Coinbase KYC or transfers still resume on the live round; never a saved price or authorization. */
export const PLAY_RESUME_MAX_MS = 24 * 60 * 60_000;
export const PENDING_DEPOSIT_KEY = "boveda:pending-deposit:v2";
/** Same cap as the deposit form ($5,000). */
export const RESUME_MAX_MICRO = 5_000_000_000n;
/** `baseline`: dollars (micro-USDC, as text) the wallet had before the purchase, so the flow waits for the NEW dollars. */
export type ResumeDeposit = { vaultId: string; amount: string; position?: string; migrate?: boolean; baseline?: string; owner?: string; at: number };
/** `roundId`: the round the play was picked on, so a closed round is flagged instead of silently moved. */
export type ResumePlay = { market: string; window: string; side: "up" | "down"; amount: string; roundId?: string; followLiveRound?: boolean; entryJourney?: boolean; chooseNewSide?: boolean; baseline?: string; at: number };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** Display-only ownership: never an authentication or transaction permission. */
export const DEPOSIT_ACCOUNT_KEY = "boveda:deposit-account:v1";
const GUEST_DEPOSIT_OWNER = "guest-intent:v1";
type DepositStore = Pick<Storage, "setItem"> & Partial<Pick<Storage, "getItem">>;
const ls = (): Store => {
  try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; }
};

function save(key: string, v: object, store: Pick<Storage, "setItem">, now: number) {
  try { store.setItem(key, JSON.stringify({ ...v, at: now })); } catch { /* storage blocked */ }
}
function clear(key: string, store: Pick<Storage, "removeItem">) {
  try { store.removeItem(key); } catch { /* ignore */ }
}
function peek<T extends { at: number }>(key: string, ok: (r: T) => boolean, store: Pick<Storage, "getItem" | "removeItem">, now: number, maxMs = RESUME_MAX_MS): T | null {
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const r = JSON.parse(raw) as T;
    if (!r || !Number.isFinite(r.at) || r.at > now || !ok(r) || now - r.at > maxMs) { clear(key, store); return null; }
    return r;
  } catch { clear(key, store); return null; }
}
const okBaseline = (b: unknown) => b === undefined || (typeof b === "string" && /^\d+$/.test(b));

function depositOwner(store: Partial<Pick<Storage, "getItem">>): string {
  try { return store.getItem?.(DEPOSIT_ACCOUNT_KEY) || GUEST_DEPOSIT_OWNER; } catch { return GUEST_DEPOSIT_OWNER; }
}
function ownedDeposit(r: ResumeDeposit, store: Pick<Storage, "getItem">): boolean {
  return r.owner === depositOwner(store);
}
/** Called only after the secure provider knows the identity, not while it is still restoring it. */
export function syncDepositAccount(account: string | null, store: Store = ls(), accountCreatedAt: number | null = null) {
  try {
    const previous = store.getItem(DEPOSIT_ACCOUNT_KEY);
    let adoptedGuest = false;
    for (const key of [RESUME_KEY, PENDING_DEPOSIT_KEY]) {
      const raw = store.getItem(key);
      if (!raw) continue;
      try {
        const draft = JSON.parse(raw) as ResumeDeposit;
        if (account && draft.owner === account) continue;
        // A visitor draft follows registration only, never login to an existing account.
        // Unknown creation time fails closed; account-owned funding receipts remain untouched.
        const registeredAfterDraft = accountCreatedAt != null && Number.isFinite(accountCreatedAt) &&
          Number.isFinite(draft.at) && accountCreatedAt >= draft.at &&
          Date.now() - draft.at <= DEPOSIT_RESUME_MAX_MS;
        if (account && !previous && draft.owner === GUEST_DEPOSIT_OWNER && registeredAfterDraft) {
          store.setItem(key, JSON.stringify({ ...draft, owner: account })); adoptedGuest = true;
        } else if (!account && !previous && draft.owner === GUEST_DEPOSIT_OWNER) continue;
        else store.removeItem(key);
      } catch { store.removeItem(key); }
    }
    if (previous !== account) {
      pausedVault = null;
      minimizedWaitVault = null;
      if (!adoptedGuest) store.removeItem("boveda:wallet-journey:v1");
    }
    if (account) store.setItem(DEPOSIT_ACCOUNT_KEY, account);
    else store.removeItem(DEPOSIT_ACCOUNT_KEY);
  } catch { /* optional browser drafts; never affect the secure session */ }
}
/** Reconcile only a new opening, never an intentional top-up, migration or strategy journal. */
export function discardCompletedDeposit(vaultIds: readonly string[], complete: boolean, store: Store = ls()): boolean {
  if (!complete) return false;
  const draft = peekResumeDeposit(store) ?? peekPendingDeposit(store);
  if (!draft || draft.position || draft.migrate || !vaultIds.includes(draft.vaultId)) return false;
  clearResumeDeposit(store); clearPendingDeposit(store);
  store.removeItem("boveda:wallet-journey:v1");
  pausedVault = null;
  minimizedWaitVault = null;
  return true;
}

export function saveResumeDeposit(r: Omit<ResumeDeposit, "at">, store: DepositStore = ls(), now = Date.now()) { save(RESUME_KEY, { ...r, owner: depositOwner(store) }, store, now); }
export function clearResumeDeposit(store: Pick<Storage, "removeItem"> = ls()) { clear(RESUME_KEY, store); }
/** Reads without consuming; after 24 hours the person starts a new quote. */
export function peekResumeDeposit(store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumeDeposit | null {
  return peek<ResumeDeposit>(RESUME_KEY, (r) => typeof r.vaultId === "string" && typeof r.amount === "string" && okBaseline(r.baseline) && ownedDeposit(r, store), store, now, DEPOSIT_RESUME_MAX_MS);
}
export function savePendingDeposit(r: Pick<ResumeDeposit, "vaultId" | "amount">, store: DepositStore = ls(), now = Date.now()) { save(PENDING_DEPOSIT_KEY, { ...r, owner: depositOwner(store) }, store, now); }
export function clearPendingDeposit(store: Pick<Storage, "removeItem"> = ls()) { clear(PENDING_DEPOSIT_KEY, store); }
export function peekPendingDeposit(store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumeDeposit | null {
  return peek<ResumeDeposit>(PENDING_DEPOSIT_KEY, (r) => typeof r.vaultId === "string" && typeof r.amount === "string" && /^\d+(\.\d{1,6})?$/.test(r.amount) && (decimalToUnits(r.amount, 6) ?? 0n) > 0n && (decimalToUnits(r.amount, 6) ?? 0n) <= RESUME_MAX_MICRO && ownedDeposit(r, store), store, now, DEPOSIT_RESUME_MAX_MS);
}
/** Closed without cancelling: within this app load the deposit waits behind its reminder instead of reopening on every screen; a reload reopens it. Display only. */
let pausedVault: string | null = null;
/** Minimize only the incoming-funds wait, never pause signing or a submitted deposit. */
let minimizedWaitVault: string | null = null;
// Display-only dismissal for this app load; a refresh starts with no hidden wait.
let hiddenWait: string | null = null;
export function hideFundingWait(key: string) { hiddenWait = key; }
export function fundingWaitHidden(key: string): boolean { return hiddenWait === key; }
export function minimizeDepositWait(vaultId: string) { minimizedWaitVault = vaultId; }
export function restoreDepositWait() { minimizedWaitVault = null; }
export function depositWaitMinimized(vaultId: string): boolean { return minimizedWaitVault === vaultId; }
export function pauseDepositInTab(vaultId: string) { pausedVault = vaultId; }
export function resumeDepositInTab() { pausedVault = null; minimizedWaitVault = null; hiddenWait = null; }
export function depositPausedInTab(vaultId: string): boolean { return pausedVault === vaultId; }
/** A saved visitor draft is not a session: reopen only after verified access and wallet readiness. */
export function peekSessionPendingDeposit(authenticated: boolean, wallet: string | null | undefined, store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumeDeposit | null {
  // A Coinbase handoff belongs to Billetera's host, not the initial Vaults quote.
  return authenticated && wallet && !peekResumeDeposit(store, now) ? peekPendingDeposit(store, now) : null;
}
/** Reads and clears the pending deposit. */
export function takeResumeDeposit(store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumeDeposit | null {
  const r = peekResumeDeposit(store, now);
  clearResumeDeposit(store);
  return r;
}

export function saveResumePlay(r: Omit<ResumePlay, "at">, store: Pick<Storage, "setItem"> = ls(), now = Date.now()) { save(RESUME_PLAY_KEY, r, store, now); }
export function clearResumePlay(store: Pick<Storage, "removeItem"> = ls()) { clear(RESUME_PLAY_KEY, store); }
export function peekResumePlay(store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumePlay | null {
  return peek<ResumePlay>(RESUME_PLAY_KEY, (r) => typeof r.market === "string" && typeof r.window === "string" && (r.side === "up" || r.side === "down") && typeof r.amount === "string" && okBaseline(r.baseline), store, now, PLAY_RESUME_MAX_MS);
}

/** Browser-only intent, not a quote or authorization; survives OAuth for at most 30 minutes. */
export const PENDING_PLAY_KEY = "boveda:pending-play";
export const PENDING_PLAY_CHANGED = "boveda:pending-play-changed";
export function savePendingPlay(r: Omit<ResumePlay, "at" | "baseline">, store: Pick<Storage, "setItem"> = ls(), now = Date.now()) {
  save(PENDING_PLAY_KEY, r, store, now);
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PENDING_PLAY_CHANGED));
}
export function clearPendingPlay(store: Pick<Storage, "removeItem"> = ls()) { clear(PENDING_PLAY_KEY, store); }
export function peekPendingPlay(store: Pick<Storage, "getItem" | "removeItem"> = ls(), now = Date.now()): ResumePlay | null {
  return peek<ResumePlay>(PENDING_PLAY_KEY, (r) => typeof r.market === "string" && typeof r.window === "string" && (r.side === "up" || r.side === "down") && typeof r.amount === "string", store, now);
}

/** Only registration/funding returns opt into the current round; an open review keeps its original round. */
export function resumePlayRoundId(play: ResumePlay, currentRoundId: string): string {
  return play.followLiveRound === true ? currentRoundId : play.roundId ?? currentRoundId;
}

/** True once dollars beyond what the wallet held before the purchase have landed (no baseline recorded → any dollars). */
export function newFundsArrived(usdcMicro: bigint | undefined | null, baseline?: string): boolean {
  if (usdcMicro == null) return false;
  const before = baseline ? BigInt(baseline) : 0n;
  return usdcMicro > before;
}

/** Deposit amount on return: what the person chose, never more than the dollars available (nor $5,000); no amount chosen → all available dollars. */
export function fitResumeAmount(amount: string, usdcMicro: bigint): string {
  const cap = usdcMicro < RESUME_MAX_MICRO ? usdcMicro : RESUME_MAX_MICRO;
  const chosen = decimalToUnits(amount.replace(/,/g, "") || "0", 6);
  const micro = chosen != null && chosen > 0n && chosen < cap ? chosen : cap;
  return unitsToDecimal(micro, 6);
}

export type ResumeStep =
  | { kind: "none" }
  | { kind: "wait"; for: "play" | "deposit"; vaultId?: string }
  | { kind: "play" }
  | { kind: "deposit"; vaultId: string; amount: string; position?: string; migrate?: boolean };

/** What Billetera does on return from Coinbase: a pending play wins over a deposit; both wait until the new dollars land. */
export function resumeStep(play: ResumePlay | null, deposit: ResumeDeposit | null, usdcMicro: bigint | undefined): ResumeStep {
  if (play) return newFundsArrived(usdcMicro, play.baseline) ? { kind: "play" } : { kind: "wait", for: "play" };
  if (!deposit) return { kind: "none" };
  if (usdcMicro == null || !newFundsArrived(usdcMicro, deposit.baseline)) return { kind: "wait", for: "deposit", vaultId: deposit.vaultId };
  return { kind: "deposit", vaultId: deposit.vaultId, amount: fitResumeAmount(deposit.amount, usdcMicro), ...(deposit.position ? { position: deposit.position } : {}), ...(deposit.migrate ? { migrate: true } : {}) };
}
