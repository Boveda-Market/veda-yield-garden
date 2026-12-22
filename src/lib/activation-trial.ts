/** 90-day trial: the $5 first activation works like a refundable opening deposit. Rules approved by the owner (Dec 22 2026). */
export const TRIAL_DAYS = 90;
export const TRIAL_MS = TRIAL_DAYS * 86_400_000;
/** Only the $5 first activation is refunded; the operations reserve always belongs to the user. */
export const TRIAL_REFUND_MICRO = 5_000_000n;
/** Leaving means selling 100%: only cents that Coinbase's two-decimal amounts cannot express may stay behind (under $0.10). */
export const TRIAL_DUST_MICRO = 99_999n;
export type TrialStatus = "active" | "refunding" | "refunded" | "forfeited";

/** The refund window runs for 90 days from the confirmed activation payment. */
export function trialOpen(activatedAtMs: number, nowMs: number) { return nowMs >= activatedAtMs && nowMs - activatedAtMs <= TRIAL_MS; }

/** A Coinbase exit qualifies only with every vault closed and the whole dollar balance sold (the refund itself may be sold too). */
export function exitQualifies(input: { openVaults: number; balanceMicro: bigint; sellMicro: bigint }) {
  if (input.openVaults > 0 || input.sellMicro <= 0n) return false;
  if (input.sellMicro > input.balanceMicro + TRIAL_REFUND_MICRO) return false;
  return input.balanceMicro - input.sellMicro <= TRIAL_DUST_MICRO;
}

/** After a refund, the next vault opening pays the $5 again (once), with no new trial. */
export function reactivationDue(status: TrialStatus | null, refundedAtMs: number | null, confirmedActivationsMs: readonly number[]) {
  if (status !== "refunded" || refundedAtMs == null) return false;
  return !confirmedActivationsMs.some((at) => at > refundedAtMs);
}

const PLAIN_PROGRAMS = new Set([
  "11111111111111111111111111111111",
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  "ComputeBudget111111111111111111111111111111",
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EhEpuVbRbaQGa",
]);
/** Native SOL above this counts as a transfer (a new token account's rent is about 0.002 SOL). */
const NATIVE_TRANSFER_LAMPORTS = 3_000_000n;
export type TxFacts = {
  signature: string;
  failed: boolean;
  signers: readonly string[];
  programs: readonly string[];
  /** Net token change per owner and mint in this transaction (raw units). */
  tokenDeltas: readonly { owner: string; mint: string; delta: bigint }[];
  /** Net lamport change per account that is not a token account. */
  nativeDeltas: readonly { account: string; delta: bigint }[];
};
/**
 * A transfer out of Bóveda: a transaction the wallet signed that only moves coins (no vault, swap or game program)
 * and leaves coins or SOL with someone who is not the wallet, the treasury or a confirmed Coinbase sale address.
 */
export function isOutgoingTransfer(tx: TxFacts, wallet: string, allowed: ReadonlySet<string>) {
  if (tx.failed || !tx.signers.includes(wallet)) return false;
  if (tx.programs.length === 0 || tx.programs.some((p) => !PLAIN_PROGRAMS.has(p))) return false;
  const ok = (who: string) => who === wallet || allowed.has(who);
  if (!tx.tokenDeltas.some((d) => d.owner === wallet && d.delta < 0n) && !tx.nativeDeltas.some((d) => d.account === wallet && d.delta < 0n)) return false;
  if (tx.tokenDeltas.some((d) => d.delta > 0n && !ok(d.owner))) return true;
  return tx.nativeDeltas.some((d) => d.delta >= NATIVE_TRANSFER_LAMPORTS && !ok(d.account));
}
