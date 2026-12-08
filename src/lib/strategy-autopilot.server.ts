import bs58 from "bs58";
import { Buffer } from "buffer";
import { PublicKey, VersionedTransaction, type Connection } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { USDC_MINT, type ChainPosition } from "@/lib/solana-data";
import { AUTOPILOT_FEE_ATA, AUTOPILOT_PROGRAMS, onlyAllowedPrograms } from "@/lib/autopilot";
import { privyWalletRpc } from "@/lib/privy-signer";
import { reconcilePilotReceipt, type PositionPilot } from "@/lib/autopilot-receipt.server";
import { strategyCreditAvailable } from "@/lib/strategy-autopilot";
import { simulateStrategyFeeHarvest, simulateStrategyCreditDeposit } from "@/lib/dlmm.server";

type Db = { from: (table: string) => any };
type Credit = {
  wallet: string; target_position: string; source_position: string; source_vault: string; target_vault: string;
  state: "harvesting" | "ready" | "consuming" | "done" | "failed";
  harvest_signature: string; harvest_blockhash: string; harvest_height: number; harvest_submitted_at: string;
  minimum_credit_micro: string; cash_floor_micro: string; credit_micro: string;
  rebalance_signature: string | null; rebalance_blockhash: string | null; rebalance_height: number | null; rebalance_submitted_at: string | null;
};
type Context = { db: Db; connection: Connection; wallet: string; walletId: string; appSecret: string; seed: string; deadline: number; stillEnabled: () => Promise<boolean> };

export function pilotTransactionAllowed(tx: VersionedTransaction, wallet: string) {
  const keys = tx.message.staticAccountKeys.map(k => k.toBase58());
  const programs = tx.message.compiledInstructions.map(ix => keys[ix.programIdIndex] ?? "");
  const tokens = tx.message.compiledInstructions.filter(ix => keys[ix.programIdIndex] === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
  return keys[0] === wallet && tx.message.header.numRequiredSignatures === 1 && tx.message.addressTableLookups.length === 0
    && tokens.length <= 1 && tokens.every(ix => ix.data[0] === 12 && keys[ix.accountKeyIndexes[2] ?? -1] === AUTOPILOT_FEE_ATA)
    && onlyAllowedPrograms(programs, AUTOPILOT_PROGRAMS) && tx.serialize().length <= 1232;
}

const receipt = (row: Credit, consuming = false): PositionPilot => ({
  wallet: row.wallet, position: row.target_position, vault_id: row.target_vault, state: "pending", last_attempt_at: null, last_rebalance_at: null,
  last_signature: consuming ? row.rebalance_signature : row.harvest_signature,
  blockhash: consuming ? row.rebalance_blockhash : row.harvest_blockhash,
  last_valid_block_height: consuming ? row.rebalance_height : row.harvest_height,
  submitted_at: consuming ? row.rebalance_submitted_at : row.harvest_submitted_at,
  last_result: null, last_gains_usd: null, gains_destination: "vault",
});

/** All monetary stages are durable; a missing response never permits a second signature. */
export async function strategyCreditController(ctx: Context) {
  const read = await ctx.db.from("strategy_autopilot_credits").select("*").eq("wallet", ctx.wallet).limit(40);
  if (read.error) throw new Error("Credit store unavailable");
  const rows = new Map<string, Credit>((read.data ?? []).filter((r: Credit) => typeof r.harvest_signature === "string").map((r: Credit) => [r.target_position, r]));
  const save = async (row: Credit, patch: Partial<Credit>) => {
    const result = await ctx.db.from("strategy_autopilot_credits").upsert({ ...row, ...patch, updated_at: new Date().toISOString() }, { onConflict: "target_position" });
    if (result.error) throw new Error("Credit could not be persisted");
    Object.assign(row, patch); rows.set(row.target_position, row);
  };
  const sign = async (base64: string, height: number) => {
    const tx = VersionedTransaction.deserialize(Buffer.from(base64, "base64"));
    if (Date.now() >= ctx.deadline || !pilotTransactionAllowed(tx, ctx.wallet) || !Number.isSafeInteger(height) || height <= 0 || await ctx.connection.getBlockHeight("finalized") > height || !await ctx.stillEnabled()) return null;
    const result = await privyWalletRpc(ctx.walletId, { method: "signTransaction", chain_type: "solana", params: { transaction: base64, encoding: "base64" } }, ctx);
    const bytes = result.data?.signed_transaction;
    if (!bytes) return null;
    const signed = VersionedTransaction.deserialize(Buffer.from(bytes, "base64"));
    const signature = signed.signatures[0];
    if (!signature?.some(b => b !== 0) || !Buffer.from(signed.message.serialize()).equals(Buffer.from(tx.message.serialize())) || Date.now() >= ctx.deadline || !await ctx.stillEnabled()) return null;
    return { bytes: Buffer.from(bytes, "base64"), signature: bs58.encode(signature), blockhash: tx.message.recentBlockhash };
  };
  const broadcast = async (bytes: Uint8Array) => {
    if (Date.now() < ctx.deadline && await ctx.stillEnabled()) await ctx.connection.sendRawTransaction(bytes, { skipPreflight: false, maxRetries: 3 }).catch(() => undefined);
  };
  const settle = async (row: Credit) => {
    if (row.state === "consuming") {
      const status = await reconcilePilotReceipt(ctx.connection, receipt(row, true));
      if (status === "confirmed") await save(row, { state: "done", credit_micro: "0" });
      else if (status === "failed" || status === "expired") await save(row, { state: "ready", rebalance_signature: null });
    }
    if (row.state !== "harvesting") return;
    const status = await reconcilePilotReceipt(ctx.connection, receipt(row));
    if (status === "failed" || status === "expired") { await save(row, { state: "failed" }); return; }
    if (status !== "confirmed") return;
    const tx = await ctx.connection.getTransaction(row.harvest_signature, { commitment: "confirmed", maxSupportedTransactionVersion: 1 }).catch(() => null);
    if (!tx?.meta || tx.meta.err) return;
    const balance = (items: typeof tx.meta.preTokenBalances) => (items ?? []).filter(r => r.owner === ctx.wallet && r.mint === USDC_MINT && r.uiTokenAmount.decimals === 6).reduce((n, r) => n + BigInt(r.uiTokenAmount.amount), 0n);
    const delta = balance(tx.meta.postTokenBalances) - balance(tx.meta.preTokenBalances);
    if (delta < BigInt(row.minimum_credit_micro)) return;
    await save(row, { state: "ready", credit_micro: delta.toString() });
  };
  for (const row of rows.values()) {
    if (Date.now() >= ctx.deadline) break;
    await settle(row).catch(() => undefined);
  }
  const available = async (row: Credit) => {
    if (row.state !== "ready") return null;
    const credit = BigInt(row.credit_micro), floor = BigInt(row.cash_floor_micro);
    const ata = getAssociatedTokenAddressSync(new PublicKey(USDC_MINT), new PublicKey(ctx.wallet));
    const cash = await ctx.connection.getTokenAccountBalance(ata).catch(() => null);
    if (!cash) return null;
    if (strategyCreditAvailable(BigInt(cash.value.amount), floor, credit)) return { credit, floor };
    // The wallet spent dollars after the harvest (withdrawal or send), so the protected floor can no longer be told
    // apart from the earned credit: release the reservation instead of blocking sweeps and future harvests forever.
    await save(row, { state: "failed" });
    return null;
  };
  return {
    reserved: () => [...rows.values()].some(r => r.state === "harvesting" || r.state === "ready" || r.state === "consuming"),
    async forRebalance(target: ChainPosition, companion: ChainPosition | null) {
      let row = rows.get(target.address);
      if ((!row || row.state === "done" || row.state === "failed") && companion && ![...rows.values()].some(r => r.state === "harvesting" || r.state === "ready" || r.state === "consuming")) {
        const quote = await simulateStrategyFeeHarvest(ctx.connection, { wallet: ctx.wallet, position: companion.address, vaultId: companion.vaultId as "btc" | "trump" });
        if (quote) {
          const signed = await sign(quote.transaction, quote.lastValidBlockHeight);
          if (signed) {
            row = { wallet: ctx.wallet, target_position: target.address, target_vault: target.vaultId, source_position: companion.address, source_vault: companion.vaultId,
              state: "harvesting", harvest_signature: signed.signature, harvest_blockhash: signed.blockhash, harvest_height: quote.lastValidBlockHeight, harvest_submitted_at: new Date().toISOString(),
              cash_floor_micro: quote.cashFloor.toString(), minimum_credit_micro: quote.minimumCredit.toString(), credit_micro: "0", rebalance_signature: null, rebalance_blockhash: null, rebalance_height: null, rebalance_submitted_at: null };
            await save(row, {}); // must land before broadcasting
            await broadcast(signed.bytes);
            await settle(row);
          }
        }
      }
      if (!row || row.wallet !== ctx.wallet || row.target_vault !== target.vaultId) return null;
      const amount = await available(row);
      if (!amount) return null;
      return { ...amount, bind: (signature: string, blockhash: string, height: number) => save(row, { state: "consuming", rebalance_signature: signature, rebalance_blockhash: blockhash, rebalance_height: height, rebalance_submitted_at: new Date().toISOString() }) };
    },
    async recoverInRange(target: ChainPosition) {
      const row = rows.get(target.address);
      if (!row || target.outOfRange || target.locked || row.target_vault !== target.vaultId) return;
      const amount = await available(row);
      if (!amount) return;
      const quote = await simulateStrategyCreditDeposit(ctx.connection, { wallet: ctx.wallet, position: target.address, vaultId: target.vaultId as "btc" | "trump" }, amount.credit, amount.floor);
      if (!quote) return;
      const signed = await sign(quote.transaction, quote.lastValidBlockHeight);
      if (!signed) return;
      await save(row, { state: "consuming", rebalance_signature: signed.signature, rebalance_blockhash: signed.blockhash, rebalance_height: quote.lastValidBlockHeight, rebalance_submitted_at: new Date().toISOString() });
      await broadcast(signed.bytes);
      await settle(row);
    },
  };
}