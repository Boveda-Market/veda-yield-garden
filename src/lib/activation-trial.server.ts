import { TRIAL_MS, TRIAL_REFUND_MICRO, type TrialStatus } from "@/lib/activation-trial";
import type { Connection } from "@solana/web3.js";

type TrialRow = { privy_user_id: string; wallet: string; activation_signature: string; activated_at: string; status: TrialStatus; clean_through: string | null; refund_signature: string | null; refund_last_valid_block_height: number | null; refunded_at: string | null };
type Db = { from: (table: string) => any };
async function db(): Promise<Db> { const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); return supabaseAdmin as unknown as Db; }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The treasury pays the network fee, so its signature is the transaction id known before the user signs. */
async function payerSignature(transactionBase64: string) {
  const { VersionedTransaction } = await import("@solana/web3.js");
  const bs58 = (await import("bs58")).default;
  const sig = VersionedTransaction.deserialize(Buffer.from(transactionBase64, "base64")).signatures[0];
  if (!sig || sig.every((b) => b === 0)) throw new Error("unsigned activation");
  return bs58.encode(sig);
}

/** Preserves a prepared $5 activation receipt by its expected signature before its bytes leave the server; the payment only counts once the network confirms it. */
export async function recordActivationAttempt(privyUserId: string, wallet: string, transactionBase64: string, feeMicro: bigint, lastValidBlockHeight: number) {
  const signature = await payerSignature(transactionBase64);
  const { error } = await (await db()).from("activation_attempts").insert({ signature, privy_user_id: privyUserId, wallet, fee_micro: feeMicro.toString(), last_valid_block_height: lastValidBlockHeight });
  if (error) throw new Error("activation attempt not recorded");
}

async function readTrial(privyUserId: string): Promise<TrialRow | null> {
  const { data, error } = await (await db()).from("activation_trials").select("privy_user_id, wallet, activation_signature, activated_at, status, clean_through, refund_signature, refund_last_valid_block_height, refunded_at").eq("privy_user_id", privyUserId).maybeSingle();
  if (error) throw new Error("trial read failed");
  return (data as TrialRow | null) ?? null;
}

/** A refund in flight becomes final only when the network confirms it; an expired one frees the trial again. */
async function settleRefund(conn: Connection, trial: TrialRow): Promise<TrialRow> {
  if (trial.status !== "refunding" || !trial.refund_signature) return trial;
  const d = await db();
  const st = (await conn.getSignatureStatuses([trial.refund_signature], { searchTransactionHistory: true })).value[0];
  if (st && !st.err && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) {
    const at = new Date().toISOString();
    await d.from("activation_trials").update({ status: "refunded", refunded_at: at, updated_at: at }).eq("privy_user_id", trial.privy_user_id).eq("status", "refunding");
    return { ...trial, status: "refunded", refunded_at: at };
  }
  const expired = st?.err || (trial.refund_last_valid_block_height != null && (await conn.getBlockHeight("confirmed")) > trial.refund_last_valid_block_height);
  if (!expired) return trial;
  // Re-check once after expiry so a transaction that landed in its last valid block is never released.
  const again = (await conn.getSignatureStatuses([trial.refund_signature], { searchTransactionHistory: true })).value[0];
  if (again && !again.err) return trial;
  await d.from("activation_trials").update({ status: "active", refund_signature: null, refund_last_valid_block_height: null, refund_locked_at: null, updated_at: new Date().toISOString() }).eq("privy_user_id", trial.privy_user_id).eq("status", "refunding").eq("refund_signature", trial.refund_signature);
  return { ...trial, status: "active", refund_signature: null };
}

/** Dollars the treasury owes back if every open trial left today; never counted as free treasury money. */
export async function trialLiabilityMicro() {
  const since = new Date(Date.now() - TRIAL_MS).toISOString();
  const { count, error } = await (await db()).from("activation_trials").select("privy_user_id", { count: "exact", head: true }).in("status", ["active", "refunding"]).gte("activated_at", since);
  if (error || typeof count !== "number") throw new Error("trial liability read failed");
  return BigInt(count) * TRIAL_REFUND_MICRO;
}

/** Called after the user signs so the refund is marked as paid right away instead of at the next visit. */
export async function settleTrialExit(apiKey: string, privyUserId: string) {
  const row = await readTrial(privyUserId);
  if (!row || row.status !== "refunding") return row?.status ?? null;
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const conn = heliusConnection(apiKey);
  let trial = row;
  for (let i = 0; i < 6 && trial.status === "refunding"; i++) { if (i) await wait(1500); trial = await settleRefund(conn, trial); }
  return trial.status;
}
