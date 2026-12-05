import { ComputeBudgetProgram, type Connection, type PublicKey, type TransactionInstruction, type VersionedMessage } from "@solana/web3.js";

/** Modest fixed priority price; an explicit price stops wallets adding inflated congestion fees. */
export const PRIORITY_MICRO_LAMPORTS = 60_000;
export const MAX_COMPUTE_UNITS = 1_400_000;

/** Simulated usage plus a 25% margin and 20k buffer, capped at the network maximum. */
export function computeLimit(unitsConsumed: number | undefined | null): number {
  if (!unitsConsumed || unitsConsumed <= 0) return MAX_COMPUTE_UNITS;
  return Math.min(MAX_COMPUTE_UNITS, Math.ceil(unitsConsumed * 1.25) + 20_000);
}

/** Small transfers use few units, so the fixed price alone is ignored on a busy network: guarantee ~10,000 lamports of priority. */
export const SMALL_TX_PRIORITY_LAMPORTS = 10_000;
export function smallTxBudgetIxs(units: number): TransactionInstruction[] {
  const price = Math.max(PRIORITY_MICRO_LAMPORTS, Math.ceil(SMALL_TX_PRIORITY_LAMPORTS * 1_000_000 / units));
  return [ComputeBudgetProgram.setComputeUnitLimit({ units }), ComputeBudgetProgram.setComputeUnitPrice({ microLamports: price })];
}

export function computeBudgetIxs(units: number, priorityMicroLamports = PRIORITY_MICRO_LAMPORTS): TransactionInstruction[] {
  return [ComputeBudgetProgram.setComputeUnitLimit({ units }), ComputeBudgetProgram.setComputeUnitPrice({ microLamports: priorityMicroLamports })];
}

/** Autopilot follows the 75th percentile of recent fees, with both a unit-price and a total-lamport ceiling. */
export const AUTOPILOT_PRIORITY_MAX_MICRO_LAMPORTS = 250_000;
export const AUTOPILOT_PRIORITY_MAX_LAMPORTS = 100_000n;
export function adaptivePriorityMicroLamports(samples: readonly { prioritizationFee: number }[], units: number): number {
  const fees = samples.map((s) => s.prioritizationFee).filter((fee) => Number.isSafeInteger(fee) && fee >= 0).sort((a, b) => a - b);
  const percentile75 = fees.length ? fees[Math.ceil(fees.length * 0.75) - 1] ?? 0 : 0;
  const safeUnits = Number.isFinite(units) && units > 0 ? Math.min(MAX_COMPUTE_UNITS, Math.ceil(units)) : MAX_COMPUTE_UNITS;
  const totalCap = Math.floor(Number(AUTOPILOT_PRIORITY_MAX_LAMPORTS) * 1_000_000 / safeUnits);
  const ceiling = Math.max(PRIORITY_MICRO_LAMPORTS, Math.min(AUTOPILOT_PRIORITY_MAX_MICRO_LAMPORTS, totalCap));
  return Math.min(ceiling, Math.max(PRIORITY_MICRO_LAMPORTS, percentile75));
}

/** Recent pool-specific fee market; an unavailable sample falls back to the normal fixed priority. */
export async function recentAutopilotPriority(connection: Connection, units: number, accounts: readonly PublicKey[]): Promise<number> {
  try {
    const samples = await connection.getRecentPrioritizationFees({ lockedWritableAccounts: [...accounts] });
    return adaptivePriorityMicroLamports(samples, units);
  } catch {
    return adaptivePriorityMicroLamports([], units);
  }
}

/** Network fee the protocol charges: 5,000 lamports per signature plus the priority price on the compute limit. */
export function expectedNetworkFee(signatures: number, units: number, priorityMicroLamports = PRIORITY_MICRO_LAMPORTS): bigint {
  return 5_000n * BigInt(signatures) + (BigInt(units) * BigInt(priorityMicroLamports) + 999_999n) / 1_000_000n;
}

/**
 * Asks the node for the fee; a node that has not seen our fresh blockhash yet answers null,
 * so retry briefly and then fall back to the protocol formula instead of failing the operation.
 */
export async function networkFeeOf(connection: Connection, message: VersionedMessage, units: number, priorityMicroLamports = PRIORITY_MICRO_LAMPORTS): Promise<bigint> {
  for (let i = 0; i < 2; i++) {
    const fee = await connection.getFeeForMessage(message, "confirmed").catch(() => null);
    if (fee?.value != null) return BigInt(fee.value);
    await new Promise((r) => setTimeout(r, 400));
  }
  return expectedNetworkFee(message.header.numRequiredSignatures, units, priorityMicroLamports);
}
