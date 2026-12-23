import bs58 from "bs58";
import { VersionedTransaction } from "@solana/web3.js";
import { signerKeys, unseenVerdict, type TrackedStatus } from "@/lib/pilot-deposit";

/**
 * Status of a transaction signed by one of the caller's own wallets.
 * With the signed bytes, an unseen transaction is either re-sent unchanged (blockhash still valid) or reported
 * "expired" (blockhash dead on the finalized chain and still no record), which means it can never land: nothing moved.
 * Never builds, signs or alters a transaction.
 */
export async function sentStatus(apiKey: string, privyUserId: string, signature: string, signed?: string): Promise<TrackedStatus> {
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  const conn = heliusConnection(apiKey);
  const owns = async (signers: string[]) => {
    if (!signers.length) return false;
    try { await Promise.any(signers.map((signer) => assertReadableWallet(privyUserId, signer))); return true; } catch { return false; }
  };
  const seen = async (): Promise<TrackedStatus | null> => {
    const status = (await conn.getSignatureStatuses([signature], { searchTransactionHistory: true })).value[0];
    if (!status) return null;
    const tx = await conn.getTransaction(signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
    if (!tx) return "pending";
    // The fee payer alone is not enough: the treasury pays the network cost of reserve refills, and the person's wallet co-signs.
    if (!(await owns(signerKeys(tx.transaction.message.staticAccountKeys.map((k) => k.toBase58()), tx.transaction.message.header.numRequiredSignatures)))) return "pending";
    if (status.err) return "failed";
    return status.confirmationStatus === "finalized" ? "finalized" : status.confirmationStatus === "confirmed" ? "confirmed" : "pending";
  };
  const first = await seen();
  if (first || !signed) return first ?? "pending";
  let bytes: Buffer, tx: VersionedTransaction;
  try { bytes = Buffer.from(signed, "base64"); tx = VersionedTransaction.deserialize(bytes); } catch { return "pending"; }
  const id = tx.signatures[0];
  if (!id || bs58.encode(id) !== signature) return "pending";
  if (!(await owns(signerKeys(tx.message.staticAccountKeys.map((k) => k.toBase58()), tx.message.header.numRequiredSignatures)))) return "pending";
  const hash = tx.message.recentBlockhash;
  const [confirmed, finalized] = await Promise.all([conn.isBlockhashValid(hash, { commitment: "confirmed" }), conn.isBlockhashValid(hash, { commitment: "finalized" })]);
  if (unseenVerdict(confirmed.value, finalized.value) === "live") {
    // Same signed bytes, nothing new to approve: a dropped send gets another chance while it can still land.
    await conn.sendRawTransaction(bytes, { skipPreflight: true, maxRetries: 0 }).catch(() => undefined);
    return "pending";
  }
  // Nodes behind a load balancer can disagree for a moment: look again, then repeat both reads before calling it expired.
  const again = await seen();
  if (again) return again;
  await new Promise((resolve) => setTimeout(resolve, 2_000));
  const [confirmedAgain, finalizedAgain] = await Promise.all([conn.isBlockhashValid(hash, { commitment: "confirmed" }), conn.isBlockhashValid(hash, { commitment: "finalized" })]);
  if (unseenVerdict(confirmedAgain.value, finalizedAgain.value) === "live") return "pending";
  // The browser additionally ignores "expired" until the operation is older than any blockhash can live (trustedStatus).
  return (await seen()) ?? "expired";
}
