// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Keypair, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction, type Connection } from "@solana/web3.js";
import { Buffer } from "buffer";
import { USDC_MINT, type ChainPosition } from "@/lib/solana-data";
import { pilotTransactionAllowed, strategyCreditController } from "@/lib/strategy-autopilot.server";

const mocks = vi.hoisted(() => ({ harvest: vi.fn(), deposit: vi.fn(), sign: vi.fn() }));
vi.mock("@/lib/dlmm.server", () => ({ simulateStrategyFeeHarvest: mocks.harvest, simulateStrategyCreditDeposit: mocks.deposit }));
vi.mock("@/lib/privy-signer", () => ({ privyWalletRpc: mocks.sign }));
const owner = Keypair.fromSeed(new Uint8Array(32).fill(9));
const wallet = owner.publicKey.toBase58();
const target = { address: "btc-position", vaultId: "btc", outOfRange: true, locked: false } as ChainPosition;
const source = { address: "trump-position", vaultId: "trump", outOfRange: false, locked: false } as ChainPosition;
const transaction = (program = "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo") => new VersionedTransaction(new TransactionMessage({ payerKey: owner.publicKey, recentBlockhash: USDC_MINT, instructions: [new TransactionInstruction({ programId: new PublicKey(program), keys: [{ pubkey: owner.publicKey, isSigner: true, isWritable: true }], data: Buffer.from([1]) })] }).compileToV0Message());
const encoded = Buffer.from(transaction().serialize()).toString("base64");

function harness() {
  const records = new Map<string, Record<string, any>>();
  let failSave = false;
  const db = { from: () => {
    const query = { select: () => query, eq: () => query, limit: async () => ({ data: [...records.values()].map(r => ({ ...r })), error: null }), upsert: async (row: Record<string, any>) => {
      if (failSave) return { error: {} };
      records.set(row['target_position'], { ...row }); return { error: null };
    } }; return query;
  } };
  const send = vi.fn(async () => { expect([...records.values()].some(r => ['harvesting', 'consuming'].includes(r['state']))).toBe(true); return "signature"; });
  const status = vi.fn().mockResolvedValue({ value: [{ confirmationStatus: "confirmed", err: null }] });
  const getTx = vi.fn().mockResolvedValue({ meta: { err: null, preTokenBalances: [{ owner: wallet, mint: USDC_MINT, uiTokenAmount: { decimals: 6, amount: "20000000" } }], postTokenBalances: [{ owner: wallet, mint: USDC_MINT, uiTokenAmount: { decimals: 6, amount: "20500000" } }] } });
  const cash = vi.fn().mockResolvedValue({ value: { amount: "20500000" } });
  const connection = { sendRawTransaction: send, getSignatureStatuses: status, getTransaction: getTx, getBlockHeight: async () => 900, getTokenAccountBalance: cash } as unknown as Connection;
  const enabled = vi.fn().mockResolvedValue(true);
  const load = (deadline = Infinity) => strategyCreditController({ db, connection, wallet, walletId: "test", appSecret: "test-only", seed: "test-only", deadline, stillEnabled: enabled });
  return { records, send, status, getTx, cash, enabled, load, failSave: () => { failSave = true; } };
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.harvest.mockResolvedValue({ transaction: encoded, lastValidBlockHeight: 1000, minimumCredit: 490_000n, cashFloor: 20_000_000n });
  mocks.deposit.mockResolvedValue({ transaction: encoded, lastValidBlockHeight: 1000 });
  mocks.sign.mockImplementation(async (_id, rpc) => { const tx = VersionedTransaction.deserialize(Buffer.from(rpc.params.transaction, "base64")); tx.sign([owner]); return { data: { signed_transaction: Buffer.from(tx.serialize()).toString("base64") } }; });
});
describe("Durable cross-compound recovery", () => {
  it("claims once, credits actual dollars, and consumes once through the target receipt", async () => {
    const h = harness(), controller = await h.load();
    const credit = await controller.forRebalance(target, source);
    expect(credit?.credit).toBe(500_000n); expect(credit?.floor).toBe(20_000_000n);
    await credit?.bind("target-signature", USDC_MINT, 1000);
    const reloaded = await h.load();
    expect(h.records.get(target.address)?.['state']).toBe("done");
    expect(await reloaded.forRebalance(target, null)).toBeNull();
    expect(mocks.harvest).toHaveBeenCalledTimes(1); expect(h.send).toHaveBeenCalledTimes(1);
  });
  it("RPC outage retains the original harvest signature and does not sign again", async () => {
    const h = harness(); h.status.mockRejectedValue(new Error("offline"));
    expect(await (await h.load()).forRebalance(target, source)).toBeNull();
    expect(await (await h.load()).forRebalance(target, source)).toBeNull();
    expect(mocks.sign).toHaveBeenCalledTimes(1); expect(h.records.get(target.address)?.['state']).toBe("harvesting");
  });
  it("never broadcasts a harvest without a persisted signature", async () => {
    const h = harness(); h.failSave();
    await expect((await h.load()).forRebalance(target, source)).rejects.toThrow();
    expect(h.send).not.toHaveBeenCalled();
  });
  it("an ambiguous broadcast is recovered by signature, not repeated", async () => {
    const h = harness(); h.send.mockRejectedValue(new Error("lost response"));
    expect((await (await h.load()).forRebalance(target, source))?.credit).toBe(500_000n);
    expect((await (await h.load()).forRebalance(target, source))?.credit).toBe(500_000n);
    expect(mocks.sign).toHaveBeenCalledTimes(1);
  });
  it("never substitutes previously available dollars for missing earned credit", async () => {
    const h = harness(); h.cash.mockResolvedValue({ value: { amount: "20000000" } });
    expect(await (await h.load()).forRebalance(target, source)).toBeNull();
    expect(h.records.get(target.address)?.['state']).toBe("failed");
    expect(mocks.deposit).not.toHaveBeenCalled();
  });
  it("a withdrawal after the harvest releases the reservation so sweeps and later harvests resume", async () => {
    const h = harness(); h.cash.mockResolvedValue({ value: { amount: "15000000" } });
    const first = await h.load();
    expect(await first.forRebalance(target, source)).toBeNull();
    expect(first.reserved()).toBe(false);
    h.cash.mockResolvedValue({ value: { amount: "20500000" } });
    expect((await (await h.load()).forRebalance(target, source))?.credit).toBe(500_000n);
    expect(mocks.harvest).toHaveBeenCalledTimes(2);
  });
  it("finishes a delayed credit in the already-centered target without harvesting again", async () => {
    const h = harness(); await (await h.load()).forRebalance(target, source);
    await (await h.load()).recoverInRange({ ...target, outOfRange: false });
    expect(mocks.deposit).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ position: target.address }), 500_000n, 20_000_000n);
    expect(mocks.harvest).toHaveBeenCalledTimes(1); expect(h.records.get(target.address)?.['state']).toBe("done");
  });
  it("rejects altered messages and unapproved programs", async () => {
    const h = harness(); mocks.sign.mockImplementation(async () => { const tx = transaction("11111111111111111111111111111111"); tx.sign([owner]); return { data: { signed_transaction: Buffer.from(tx.serialize()).toString("base64") } }; });
    expect(await (await h.load()).forRebalance(target, source)).toBeNull(); expect(h.send).not.toHaveBeenCalled();
    expect(pilotTransactionAllowed(transaction("11111111111111111111111111111111"), wallet)).toBe(false);
    expect(pilotTransactionAllowed(transaction(), wallet)).toBe(true);
  });
  it("does not sign after the deadline or when the lease was revoked", async () => {
    const h = harness();
    expect(await (await h.load(Date.now() - 1)).forRebalance(target, source)).toBeNull();
    h.enabled.mockResolvedValue(false);
    expect(await (await h.load()).forRebalance(target, source)).toBeNull(); expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("failed target receipts restore the credit rather than claiming again", async () => {
    const h = harness(); const credit = await (await h.load()).forRebalance(target, source); await credit?.bind("target-signature", USDC_MINT, 1000);
    h.status.mockResolvedValue({ value: [{ err: "rejected" }] });
    const recovered = await (await h.load()).forRebalance(target, source);
    expect(recovered?.credit).toBe(500_000n); expect(mocks.harvest).toHaveBeenCalledTimes(1);
  });
});