import { FEE_WALLET } from "@/lib/fees";
import { USDC_MINT } from "@/lib/solana-data";
import { exitQualifies, isOutgoingTransfer, reactivationDue, trialOpen, TRIAL_MS, TRIAL_REFUND_MICRO, type TrialStatus, type TxFacts } from "@/lib/activation-trial";
import type { Connection } from "@solana/web3.js";

type TrialRow = { privy_user_id: string; wallet: string; activation_signature: string; activated_at: string; status: TrialStatus; clean_through: string | null; refund_signature: string | null; refund_last_valid_block_height: number | null; refunded_at: string | null };
type AttemptRow = { signature: string; wallet: string; confirmed_at: string | null; created_at: string };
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

/** Stores a prepared $5 activation by its expected signature before its bytes leave the server; the payment only counts once the network confirms it. */
export async function recordActivationAttempt(privyUserId: string, wallet: string, transactionBase64: string, feeMicro: bigint, lastValidBlockHeight: number) {
  const signature = await payerSignature(transactionBase64);
  const { error } = await (await db()).from("activation_attempts").insert({ signature, privy_user_id: privyUserId, wallet, fee_micro: feeMicro.toString(), last_valid_block_height: lastValidBlockHeight });
  if (error) throw new Error("activation attempt not recorded");
}

/** Confirms this account's prepared activations against the network and drops the ones that expired unsigned. */
async function confirmedAttempts(conn: Connection, privyUserId: string, waitFresh = false): Promise<AttemptRow[]> {
  const d = await db();
  const read = async () => {
    const { data, error } = await d.from("activation_attempts").select("signature, wallet, confirmed_at, created_at").eq("privy_user_id", privyUserId).order("created_at", { ascending: true }).limit(200);
    if (error) throw new Error("attempts read failed");
    return (data ?? []) as AttemptRow[];
  };
  let rows = await read();
  for (let round = 0; round < (waitFresh ? 5 : 1); round++) {
    const open = rows.filter((r) => !r.confirmed_at).slice(-50);
    if (open.length === 0) break;
    const { value } = await conn.getSignatureStatuses(open.map((r) => r.signature), { searchTransactionHistory: true });
    let fresh = false;
    for (let i = 0; i < open.length; i++) {
      const row = open[i]!, st = value[i];
      const age = Date.now() - Date.parse(row.created_at);
      if (st && !st.err && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) {
        const time = await conn.getBlockTime(st.slot).catch(() => null);
        const at = new Date((time ?? Math.floor(Date.parse(row.created_at) / 1000)) * 1000).toISOString();
        await d.from("activation_attempts").update({ confirmed_at: at }).eq("signature", row.signature);
        row.confirmed_at = at;
      } else if (st?.err || age > 10 * 60_000) {
        await d.from("activation_attempts").delete().eq("signature", row.signature).is("confirmed_at", null);
      } else if (age < 120_000) fresh = true;
    }
    if (!fresh || !waitFresh) break;
    await wait(1500);
  }
  rows = rows.filter((r) => r.confirmed_at);
  return rows;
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

/** The trial starts with the first confirmed $5 activation of the account and exists once per account. */
async function resolveTrial(conn: Connection, privyUserId: string, waitFresh = false) {
  const attempts = await confirmedAttempts(conn, privyUserId, waitFresh);
  let trial = await readTrial(privyUserId);
  const first = attempts[0];
  if (!trial && first?.confirmed_at) {
    await (await db()).from("activation_trials").upsert({ privy_user_id: privyUserId, wallet: first.wallet, activation_signature: first.signature, activated_at: first.confirmed_at }, { onConflict: "privy_user_id", ignoreDuplicates: true });
    trial = await readTrial(privyUserId);
  }
  if (trial) trial = await settleRefund(conn, trial);
  return { trial, attempts };
}

/** After a refund the next vault opening pays the $5 again, once and without a new trial. Cheap for everyone else: one row read. */
export async function reactivationPending(apiKey: string, privyUserId: string, waitFresh = false) {
  const row = await readTrial(privyUserId);
  if (!row) {
    // First use after a paid activation: open the trial now so the treasury reserves its $5 from the start.
    const { data } = await (await db()).from("activation_attempts").select("signature").eq("privy_user_id", privyUserId).limit(1);
    if (data?.length) { const { heliusConnection } = await import("@/lib/solana-read.server"); await resolveTrial(heliusConnection(apiKey), privyUserId, waitFresh); }
    return false;
  }
  if (row.status !== "refunded" && row.status !== "refunding") return false;
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const { trial, attempts } = await resolveTrial(heliusConnection(apiKey), privyUserId, waitFresh);
  if (!trial) return false;
  // While the refund is still confirming, the account may not reopen for free.
  if (trial.status === "refunding") return true;
  return reactivationDue(trial.status, trial.refunded_at ? Date.parse(trial.refunded_at) : null, attempts.map((a) => Date.parse(a.confirmed_at!)));
}

/** Whether this account is inside its refundable 90 days (used only to show the offer). */
export async function trialIsOpen(privyUserId: string) {
  const row = await readTrial(privyUserId);
  return !!row && row.status === "active" && trialOpen(Date.parse(row.activated_at), Date.now());
}

/** Dollars the treasury owes back if every open trial left today; never counted as free treasury money. */
export async function trialLiabilityMicro() {
  const since = new Date(Date.now() - TRIAL_MS).toISOString();
  const { count, error } = await (await db()).from("activation_trials").select("privy_user_id", { count: "exact", head: true }).in("status", ["active", "refunding"]).gte("activated_at", since);
  if (error || typeof count !== "number") throw new Error("trial liability read failed");
  return BigInt(count) * TRIAL_REFUND_MICRO;
}

type TokenBal = { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string } };
type Key = { toBase58(): string };
type ChainTx = { meta: { err: unknown; preBalances: number[]; postBalances: number[]; preTokenBalances?: TokenBal[] | null; postTokenBalances?: TokenBal[] | null; loadedAddresses?: { writable: Key[]; readonly: Key[] } } | null; transaction: { message: { header: { numRequiredSignatures: number }; staticAccountKeys: Key[]; compiledInstructions: Array<{ programIdIndex: number }> } } } | null;

function factsOf(signature: string, tx: NonNullable<ChainTx>): TxFacts | null {
  const meta = tx.meta;
  if (!meta) return null;
  const msg = tx.transaction.message;
  const keys = [...msg.staticAccountKeys, ...(meta.loadedAddresses?.writable ?? []), ...(meta.loadedAddresses?.readonly ?? [])].map((k) => k.toBase58());
  const tokenIndexes = new Set<number>();
  const byOwner = new Map<string, { owner: string; mint: string; delta: bigint }>();
  const add = (list: TokenBal[] | null | undefined, sign: bigint) => {
    for (const b of list ?? []) {
      tokenIndexes.add(b.accountIndex);
      const owner = b.owner ?? keys[b.accountIndex] ?? "";
      const k = `${owner}:${b.mint}`;
      const cur = byOwner.get(k) ?? { owner, mint: b.mint, delta: 0n };
      cur.delta += sign * BigInt(b.uiTokenAmount.amount);
      byOwner.set(k, cur);
    }
  };
  add(meta.postTokenBalances, 1n); add(meta.preTokenBalances, -1n);
  const nativeDeltas = keys.map((account, i) => ({ account, delta: BigInt(meta.postBalances[i] ?? 0) - BigInt(meta.preBalances[i] ?? 0), i })).filter((x) => !tokenIndexes.has(x.i) && x.delta !== 0n).map(({ account, delta }) => ({ account, delta }));
  return {
    signature, failed: meta.err != null,
    signers: keys.slice(0, msg.header.numRequiredSignatures),
    programs: msg.compiledInstructions.map((ix) => keys[ix.programIdIndex] ?? "unknown"),
    tokenDeltas: [...byOwner.values()].filter((d) => d.delta !== 0n), nativeDeltas,
  };
}

/** Reads every transaction the wallet took part in since its activation (or since the last clean check) and looks for a transfer out. Fails closed when the history cannot be read in full. */
async function scanTransfers(conn: Connection, trial: TrialRow, allowed: ReadonlySet<string>): Promise<"clean" | "forfeited" | "unknown"> {
  const { PublicKey } = await import("@solana/web3.js");
  const { MAX_TX_VERSION } = await import("@/lib/solana-read.server");
  const rows = await conn.getSignaturesForAddress(new PublicKey(trial.wallet), { limit: 1000, until: trial.clean_through ?? trial.activation_signature }, "confirmed");
  if (rows.length >= 1000) return "unknown";
  const ok = rows.filter((r) => r.err === null);
  const d = await db();
  for (let i = 0; i < ok.length; i += 20) {
    const part = ok.slice(i, i + 20);
    const txs = (await conn.getTransactions(part.map((r) => r.signature), { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION })) as unknown as ChainTx[];
    for (let j = 0; j < part.length; j++) {
      const tx = txs[j], sig = part[j]!.signature;
      const facts = tx ? factsOf(sig, tx) : null;
      if (!facts) return "unknown";
      if (isOutgoingTransfer(facts, trial.wallet, allowed)) {
        await d.from("activation_trials").update({ status: "forfeited", forfeit_signature: sig, updated_at: new Date().toISOString() }).eq("privy_user_id", trial.privy_user_id).eq("status", "active");
        return "forfeited";
      }
    }
  }
  const newest = rows[0]?.signature;
  if (newest) await d.from("activation_trials").update({ clean_through: newest, updated_at: new Date().toISOString() }).eq("privy_user_id", trial.privy_user_id).eq("status", "active");
  return "clean";
}

export type TrialExit =
  | { trial: false; open: boolean }
  | { trial: true; pending: true }
  | { trial: true; pending: false; transaction: string; refundMicro: string; sellMicro: string; toAddress: string; sellId: string };

/**
 * Final exit inside the 90 days: with every vault closed, no transfer out and the whole balance sold through the Coinbase sale
 * Coinbase itself reports, the treasury returns the $5 in the same transaction and no withdrawal fee is charged.
 */
export async function prepareTrialExit(apiKey: string, secret: string, privyUserId: string, wallet: string): Promise<TrialExit> {
  const row = await readTrial(privyUserId);
  const hasAttempt = row ? true : !!(await (await db()).from("activation_attempts").select("signature").eq("privy_user_id", privyUserId).limit(1)).data?.length;
  if (!hasAttempt) return { trial: false, open: false };
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const conn = heliusConnection(apiKey);
  const { trial } = await resolveTrial(conn, privyUserId);
  if (!trial) return { trial: false, open: false };
  if (trial.status === "refunding") return { trial: true, pending: true };
  if (trial.status !== "active" || trial.wallet !== wallet || !trialOpen(Date.parse(trial.activated_at), Date.now())) return { trial: false, open: false };
  const { coinbasePendingSell, coinbaseSellAddresses } = await import("@/lib/coinbase-offramp.server");
  const sell = await coinbasePendingSell(privyUserId);
  const { solanaAddressSchema } = await import("@/lib/solana-data");
  if (!sell || !solanaAddressSchema.safeParse(sell.toAddress).success || !/^\d+(\.\d{1,6})?$/.test(sell.amount)) return { trial: false, open: true };
  const [whole, frac = ""] = sell.amount.split(".");
  const sellMicro = BigInt(whole!) * 1_000_000n + BigInt(frac.padEnd(6, "0"));
  const { PublicKey } = await import("@solana/web3.js");
  const owner = new PublicKey(wallet);
  const { readDlmmPositions } = await import("@/lib/dlmm.server");
  const [positions, accounts] = await Promise.all([
    readDlmmPositions(conn, owner),
    conn.getParsedTokenAccountsByOwner(owner, { mint: new PublicKey(USDC_MINT.toString()) }, "confirmed"),
  ]);
  const balanceMicro = accounts.value.reduce((a, x) => a + BigInt((x.account.data.parsed as { info: { tokenAmount: { amount: string } } }).info.tokenAmount.amount), 0n);
  if (!exitQualifies({ openVaults: positions.length, balanceMicro, sellMicro })) return { trial: false, open: true };
  const allowed = new Set([FEE_WALLET, ...(await coinbaseSellAddresses(privyUserId))]);
  if ((await scanTransfers(conn, trial, allowed)) !== "clean") return { trial: false, open: false };
  let lastValidBlockHeight = 0;
  const transaction = await buildTrialExit(conn, secret, wallet, sell.toAddress, sellMicro, (h) => { lastValidBlockHeight = h; });
  const refundSignature = await payerSignature(transaction);
  const now = new Date().toISOString();
  const { data: locked, error } = await (await db()).from("activation_trials").update({ status: "refunding", refund_signature: refundSignature, refund_last_valid_block_height: lastValidBlockHeight, refund_locked_at: now, updated_at: now }).eq("privy_user_id", privyUserId).eq("status", "active").select("privy_user_id");
  if (error) throw new Error("trial lock failed");
  // Another request already locked this refund: this transaction is discarded and never leaves the server.
  if (!locked?.length) return { trial: true, pending: true };
  return { trial: true, pending: false, transaction, refundMicro: TRIAL_REFUND_MICRO.toString(), sellMicro: sellMicro.toString(), toAddress: sell.toAddress, sellId: sell.id };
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

/** One atomic transaction, paid by the treasury: $5 back to the user and the user's sale to Coinbase with no Bóveda fee. Pre-signed by the treasury and simulated; the user co-signs. */
async function buildTrialExit(conn: Connection, secret: string, user: string, coinbaseAddress: string, sellMicro: bigint, onExpiry: (height: number) => void) {
  const { Keypair, PublicKey, TransactionMessage, VersionedTransaction } = await import("@solana/web3.js");
  const { createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction, getAssociatedTokenAddressSync } = await import("@solana/spl-token");
  const bs58 = (await import("bs58")).default;
  const s = secret.trim();
  const kp = Keypair.fromSecretKey(s.startsWith("[") ? Uint8Array.from(JSON.parse(s) as number[]) : bs58.decode(s));
  if (kp.publicKey.toBase58() !== FEE_WALLET) throw new Error("treasury key mismatch");
  const owner = new PublicKey(user), dest = new PublicKey(coinbaseAddress), mint = new PublicKey(USDC_MINT.toString());
  const treasuryAta = getAssociatedTokenAddressSync(mint, kp.publicKey);
  const userAta = getAssociatedTokenAddressSync(mint, owner, true);
  const destAta = getAssociatedTokenAddressSync(mint, dest, true);
  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
  const { smallTxBudgetIxs } = await import("@/lib/compute-budget");
  const message = new TransactionMessage({ payerKey: kp.publicKey, recentBlockhash: blockhash, instructions: [
    ...smallTxBudgetIxs(90_000),
    createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, userAta, owner, mint),
    createTransferCheckedInstruction(treasuryAta, mint, userAta, kp.publicKey, TRIAL_REFUND_MICRO, 6),
    createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, destAta, dest, mint),
    createTransferCheckedInstruction(userAta, mint, destAta, owner, sellMicro, 6),
  ] }).compileToV0Message();
  const tx = new VersionedTransaction(message);
  tx.sign([kp]);
  const sim = await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
  if (sim.value.err) throw new Error("simulation failed");
  onExpiry(lastValidBlockHeight);
  return Buffer.from(tx.serialize()).toString("base64");
}
