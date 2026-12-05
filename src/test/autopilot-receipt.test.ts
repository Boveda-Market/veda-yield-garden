// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { Connection } from "@solana/web3.js";
import { reconcilePilotReceipt, type PositionPilot } from "@/lib/autopilot-receipt.server";

const row: PositionPilot = { position: "position", wallet: "wallet", vault_id: "btc", state: "pending", last_attempt_at: null, last_rebalance_at: null, last_signature: "signature", last_result: null, last_gains_usd: 2, gains_destination: "wallet", last_valid_block_height: 1000, blockhash: "hash", submitted_at: "2026-12-01T14:22:02Z" };
function rpc() {
  const statuses = vi.fn().mockResolvedValue({ value: [null] });
  const getTransaction = vi.fn().mockResolvedValue(null);
  const height = vi.fn().mockResolvedValue(1001);
  const connection = { getSignatureStatuses: statuses, getTransaction, getBlockHeight: height } as unknown as Connection;
  return { connection, statuses, getTransaction, height };
}
describe("Safe receipt expiration", () => {
  it("expires only once finalized height exceeds the signed validity height", async () => {
    const h = rpc(); expect(await reconcilePilotReceipt(h.connection, row)).toBe("expired");
    expect(h.height).toHaveBeenCalledWith("finalized"); expect(h.statuses).toHaveBeenCalledTimes(2);
  });
  it("keeps a missing signature pending at the exact validity boundary", async () => {
    const h = rpc(); h.height.mockResolvedValue(1000);
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("pending");
  });
  it("an outage cannot expire a missing signature", async () => {
    const h = rpc(); h.height.mockRejectedValue(new Error("offline"));
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("unknown");
  });
  it("a delayed confirmation wins over expiration", async () => {
    const h = rpc(); h.statuses.mockResolvedValueOnce({ value: [null] }).mockResolvedValueOnce({ value: [{ err: null, confirmationStatus: "finalized" }] });
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("confirmed");
  });
  it("archival transaction evidence wins over a null status", async () => {
    const h = rpc(); h.getTransaction.mockResolvedValue({ meta: { err: null } });
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("confirmed");
  });
  it("explicit network rejection is retryable without claiming success", async () => {
    const h = rpc(); h.statuses.mockResolvedValue({ value: [{ err: { InstructionError: [0, "failed"] } }] });
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("failed");
  });
  it("processed transactions are not retried even beyond their height", async () => {
    const h = rpc(); h.statuses.mockResolvedValue({ value: [{ err: null, confirmationStatus: "processed" }] });
    expect(await reconcilePilotReceipt(h.connection, row)).toBe("pending");
    expect(h.height).not.toHaveBeenCalled();
  });
  it("a missing legacy timestamp is unknown, not an expired operation", async () => {
    const h = rpc(); expect(await reconcilePilotReceipt(h.connection, { ...row, last_valid_block_height: null, submitted_at: null })).toBe("unknown");
  });
});