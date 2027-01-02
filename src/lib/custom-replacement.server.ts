import { PublicKey, type Connection } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { USDC_MINT } from "./solana-data";
import { WSOL_MINT, isCustomAutopilotWallet } from "./custom-positions";
import { replacementBudget, replacementSchema } from "./custom-replacement";
import type { PositionPilot } from "./autopilot-receipt.server";

/** Close/open receipts are independent: a missing receipt must never be treated as an unused budget. */
export async function replacementReceipt(connection: Connection, row: PositionPilot) {
  const journal = replacementSchema.parse(row.replacement);
  if (!isCustomAutopilotWallet(row.wallet) || !row.last_signature) throw new Error("Reemplazo no verificable");
  const tx = await connection.getTransaction(row.last_signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
  if (!tx?.meta || tx.meta.err) throw new Error("Recibo de reemplazo pendiente");
  const keys = tx.transaction.message.getAccountKeys({ accountKeysFromLookups: tx.meta.loadedAddresses ?? null });
  if (keys.get(0)?.toBase58() !== row.wallet) throw new Error("Dueño no verificable");
  const mint = journal.quote === "SOL" ? WSOL_MINT : USDC_MINT;
  const ata = getAssociatedTokenAddressSync(new PublicKey(mint), new PublicKey(row.wallet)).toBase58();
  const total = (rows: typeof tx.meta.postTokenBalances) => (rows ?? []).filter(b => b.mint === mint && b.owner === row.wallet && keys.get(b.accountIndex)?.toBase58() === ata).reduce((n, b) => n + BigInt(b.uiTokenAmount.amount), 0n);
  const delta = total(tx.meta.postTokenBalances) - total(tx.meta.preTokenBalances);
  if (journal.phase === "closing") {
    if (await connection.getAccountInfo(new PublicKey(row.position), "confirmed")) throw new Error("Cierre no verificado");
    return { ...journal, phase: "ready" as const, closeSignature: row.last_signature, budgetRaw: replacementBudget(delta, journal.harvestedRaw) };
  }
  if (journal.phase !== "opening" || !journal.target || journal.lower == null || !journal.budgetRaw || delta > 0n || -delta > BigInt(journal.budgetRaw)) throw new Error("Apertura no verificable");
  const { loadDlmmSdk } = await import("./dlmm-sdk.server");
  const sdk = await loadDlmmSdk(), pool = await sdk.DLMM.create(connection, new PublicKey(journal.pool));
  const position = new PublicKey(journal.target), info = await connection.getAccountInfo(position, "confirmed");
  if (!info?.owner.equals(pool.program.programId)) throw new Error("Posición nueva pendiente");
  const state = sdk.wrapPosition(pool.program, position, info);
  if (!state.owner().equals(new PublicKey(row.wallet)) || !state.lbPair().equals(pool.pubkey) || state.lowerBinId().toNumber() !== journal.lower || state.upperBinId().toNumber() !== journal.lower + 68 || !state.liquidityShares().some(s => !s.isZero())) throw new Error("Rango nuevo no verificable");
  return { ...journal, phase: "completed" as const, openSignature: row.last_signature };
}