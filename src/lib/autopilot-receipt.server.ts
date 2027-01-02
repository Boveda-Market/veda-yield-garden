import type { Connection } from "@solana/web3.js";

export type PositionPilot = {
  position: string; wallet: string; vault_id: string;
  state: "idle" | "pending" | "confirmed" | "failed";
  last_attempt_at: string | null; last_rebalance_at: string | null;
  last_signature: string | null; last_result: string | null;
  last_gains_usd: number | string | null; gains_destination: "wallet" | "vault";
  last_valid_block_height: number | string | null; blockhash: string | null;
  submitted_at: string | null;
  protection?: import("./custom-protection").CustomProtection | null;
  pending_harvest_raw?: string | null;
  pending_exit_raw?: string | null;
  /** Owner-only: token leftover outside the ranges awaiting its automatic swap, and the sweep transaction outstanding. */
  surplus_raw?: string | null;
  pending_sweep_raw?: string | null;
  /** Owner-only: surplus a sent-but-unconfirmed recentre predicts; never sweep-eligible until that recentre confirms. */
  provisional_surplus_raw?: string | null;
  /** Owner-only durable close/reopen journal; a confirmed close is never repeated. */
  replacement?: import("./custom-replacement").CustomReplacement | null;
};

/** An RPC outage is unknown, NEVER evidence that a transaction expired. */
export async function reconcilePilotReceipt(connection: Connection, row: PositionPilot): Promise<"confirmed" | "failed" | "expired" | "pending" | "unknown"> {
  if (!row.last_signature) return "unknown";
  try {
    const status = (await connection.getSignatureStatuses([row.last_signature], { searchTransactionHistory: true })).value[0];
    if (status?.err) return "failed";
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized") return "confirmed";
    // A processed transaction may still land: only absence permits expiration.
    if (status) return "pending";
    const tx = await connection.getTransaction(row.last_signature, { commitment: "finalized", maxSupportedTransactionVersion: 1 });
    if (tx?.meta) return tx.meta.err ? "failed" : "confirmed";
    if (tx) return "unknown";
    if (row.last_valid_block_height != null) {
      const height = Number(row.last_valid_block_height);
      if (!Number.isSafeInteger(height) || height <= 0) return "unknown";
      if (await connection.getBlockHeight("finalized") <= height) return "pending";
      // Re-read AFTER expiry to catch a transaction indexed during the first read.
      const final = (await connection.getSignatureStatuses([row.last_signature], { searchTransactionHistory: true })).value[0];
      if (final?.err) return "failed";
      if (final?.confirmationStatus === "confirmed" || final?.confirmationStatus === "finalized") return "confirmed";
      return final ? "pending" : "expired";
    }
    // Old receipts have no validity height. Require an independent archival lookup
    // AND a finalized chain clock > 10 min past submission, never a wall-clock TTL alone.
    const submitted = row.submitted_at ? Date.parse(row.submitted_at) : NaN;
    if (!Number.isFinite(submitted)) return "unknown";
    const { Connection: RpcConnection } = await import("@solana/web3.js");
    const archival = new RpcConnection("https://api.mainnet-beta.solana.com", "finalized");
    const other = (await archival.getSignatureStatuses([row.last_signature], { searchTransactionHistory: true })).value[0];
    if (other?.err) return "failed";
    if (other?.confirmationStatus === "confirmed" || other?.confirmationStatus === "finalized") return "confirmed";
    if (other) return "pending";
    const historical = await archival.getTransaction(row.last_signature, { commitment: "finalized", maxSupportedTransactionVersion: 1 });
    if (historical?.meta) return historical.meta.err ? "failed" : "confirmed";
    if (historical) return "unknown";
    const slot = await connection.getSlot("finalized");
    const clock = await connection.getBlockTime(slot);
    return clock != null && clock * 1000 > submitted + 10 * 60_000 ? "expired" : "pending";
  } catch { return "unknown"; }
}