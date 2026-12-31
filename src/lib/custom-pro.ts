import { isCustomAutopilotWallet, DLMM_PRO_PROGRAM } from "./custom-positions";
import { AUTOPILOT_PROGRAMS } from "./autopilot";

/** A separately registered policy; never added to the shared public-vault policy. */
export const CUSTOM_PRO_POLICY_ID = "luu1tfa9bnhhfql25dehm62k";
export const CUSTOM_PRO_PROGRAMS: readonly string[] = [...AUTOPILOT_PROGRAMS, DLMM_PRO_PROGRAM];

export function proRange(tick: number, spacing: number, lower: number, upper: number) {
  if (![tick, spacing, lower, upper].every(Number.isSafeInteger) || spacing <= 0 || lower >= upper || lower % spacing !== 0 || upper % spacing !== 0) return null;
  const width = upper - lower;
  const center = Math.floor(tick / spacing) * spacing;
  const nextLower = center - Math.floor(width / spacing / 2) * spacing;
  return { tickLowerId: nextLower, tickUpperId: nextLower + width };
}

export function proInRange(tick: number, slots: readonly { tickLowerId: number; tickUpperId: number; unlockedLiquidity: bigint; permanentLockedLiquidity: bigint; vestingLiquidity: bigint }[]) {
  return slots.some(p => p.unlockedLiquidity + p.permanentLockedLiquidity + p.vestingLiquidity > 0n && tick >= p.tickLowerId && tick < p.tickUpperId);
}

/** Integer sqrt-price movement, not a decimal-price approximation. */
export function proImpactAllowed(before: bigint, after: bigint, maxBps: number) {
  if (before <= 0n || after <= 0n || !Number.isSafeInteger(maxBps) || maxBps < 0 || maxBps > 150) return false;
  const old = before * before, next = after * after;
  return (next > old ? next - old : old - next) * 10_000n <= old * BigInt(maxBps);
}

/** Owner protection exits only; normal recentres retain their independent 150-bps ceiling. */
export function proExitImpactAllowed(before: bigint, after: bigint, maxBps: number) {
  if (before <= 0n || after <= 0n || !Number.isSafeInteger(maxBps) || maxBps < 0 || maxBps > 500) return false;
  const old = before * before, next = after * after;
  return (next > old ? next - old : old - next) * 10_000n <= old * BigInt(maxBps);
}

export function proPermission(wallet: string, signers: readonly { signer_id?: string; override_policy_ids?: string[] }[], signerId: string) {
  return isCustomAutopilotWallet(wallet) && !!CUSTOM_PRO_POLICY_ID && signers.some(s => s.signer_id === signerId && s.override_policy_ids?.length === 1 && s.override_policy_ids[0] === CUSTOM_PRO_POLICY_ID);
}
