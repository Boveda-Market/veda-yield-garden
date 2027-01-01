import { PublicKey, type Connection } from "@solana/web3.js";
import { USDC_MINT } from "./solana-data";
import { WSOL_MINT, isCustomAutopilotWallet, type CustomPosition } from "./custom-positions";
import { creditProtection, type CustomProtection } from "./custom-protection";
import type { PositionPilot } from "./autopilot-receipt.server";

/** Bounded current-position read; no signer and no wallet cash enters the valuation. */
export async function customProtectionValue(connection: Connection, wallet: string, p: Pick<CustomPosition, "position" | "pool" | "program">) {
  if (!isCustomAutopilotWallet(wallet)) throw new Error("No disponible");
  const input = { wallet, position: p.position, pool: p.pool };
  const result = p.program === "dlmm-pro"
    ? await (await import("./custom-pro-rebalance.server")).simulateProRebalance(connection, input, { mode: "value" })
    : await (await import("./custom-positions.server")).simulateCustomRebalance(connection, input, { mode: "value" });
  if (!result.success || !result.valueRaw || !result.quoteSymbol || BigInt(result.valueRaw) <= 0n) throw new Error("No se pudo valorar la posición");
  return { raw: result.valueRaw, quote: result.quoteSymbol, price: result.priceUi ?? null };
}

/** Confirmed chain metadata, exact mint and exact wallet: not a predicted quote or a whole-wallet balance. */
export async function protectionReceipt(connection: Connection, row: PositionPilot): Promise<{ protection: CustomProtection; exitAmount?: string } | null> {
  const p = row.protection;
  if (!p || !row.last_signature || !isCustomAutopilotWallet(row.wallet)) return null;
  const exit = row.pending_exit_raw != null;
  const minimum = exit ? row.pending_exit_raw : row.pending_harvest_raw;
  if (minimum == null) return null;
  if (!exit && p.creditedSignature === row.last_signature) return { protection: p };
  const tx = await connection.getTransaction(row.last_signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
  if (!tx?.meta || tx.meta.err) throw new Error("Recibo no verificable");
  const keys = tx.transaction.message.getAccountKeys({ accountKeysFromLookups: tx.meta.loadedAddresses ?? null });
  if (keys.get(0)?.toBase58() !== row.wallet) throw new Error("Dueño no verificable");
  const mint = p.quote === "SOL" ? WSOL_MINT : USDC_MINT;
  const total = (rows: typeof tx.meta.postTokenBalances) => (rows ?? []).filter(b => b.mint === mint && b.owner === row.wallet).reduce((n, b) => n + BigInt(b.uiTokenAmount.amount), 0n);
  const delta = total(tx.meta.postTokenBalances) - total(tx.meta.preTokenBalances);
  // A landed transaction is final even when the withdrawal changed since simulation.
  // Report the real amount; never strand an already executed exit as a fresh operation.
  return exit ? { protection: { ...p, status: "closed", breachAt: null, alerted: false }, exitAmount: (delta < 0n ? 0n : delta).toString() } : { protection: creditProtection(p, row.last_signature, minimum, delta) };
}

export const protectionName = (p: CustomProtection) => p.floorBps === -2000 ? "−20%" : p.floorBps === 0 ? "0%" : "+20%";