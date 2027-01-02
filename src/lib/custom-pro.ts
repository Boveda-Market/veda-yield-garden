import { isCustomAutopilotWallet, DLMM_PRO_PROGRAM } from "./custom-positions";
import { AUTOPILOT_PROGRAMS } from "./autopilot";

/** A separately registered policy; never added to the shared public-vault policy. */
export const CUSTOM_PRO_POLICY_ID = "luu1tfa9bnhhfql25dehm62k";
export const CUSTOM_PRO_PROGRAMS: readonly string[] = [...AUTOPILOT_PROGRAMS, DLMM_PRO_PROGRAM];

/** Bounded atomic owner operations, not permission to split transactions or exceed packet limits: one net swap and a by-weight deposit keep them inside one packet. */
export const CUSTOM_PRO_MAX_RANGES = 8;
export type ProRange = { tickLowerId: number; tickUpperId: number };
export function proRanges(tick: number, spacing: number, slots: readonly ProRange[]) {
  if (!slots.length || slots.length > CUSTOM_PRO_MAX_RANGES || slots.some(s => !proRange(tick, spacing, s.tickLowerId, s.tickUpperId))) return null;
  const lower = Math.min(...slots.map(s => s.tickLowerId)), upper = Math.max(...slots.map(s => s.tickUpperId));
  const envelope = proRange(tick, spacing, lower, upper);
  if (!envelope) return null;
  const delta = envelope.tickLowerId - lower;
  const ranges = slots.map(s => ({ tickLowerId: s.tickLowerId + delta, tickUpperId: s.tickUpperId + delta }));
  if (ranges.some(s => s.tickLowerId < -443636 || s.tickUpperId > 443636)) return null;
  return ranges;
}

/** Liquidity as `unit * weight` (weights 1..255), the program's own compact shape: exact when the ranges share a common unit, else rounded once onto the 255 grid. */
export function proWeightShape(liquidities: readonly bigint[]): { unit: bigint; weights: number[] } | null {
  const live = liquidities.filter(l => l > 0n);
  if (!live.length || liquidities.some(l => l < 0n)) return null;
  const gcd = (a: bigint, b: bigint): bigint => b === 0n ? a : gcd(b, a % b);
  const common = live.reduce((a, b) => gcd(a, b)), max = live.reduce((a, b) => a > b ? a : b);
  const unit = max / common <= 255n ? common : max / 255n;
  const weights = liquidities.map(l => l === 0n ? 0 : Math.min(255, Math.max(1, Number((l * 2n + unit) / (unit * 2n)))));
  return { unit, weights };
}

/** Liquidity per weight unit that keeps the stepped distribution, rounded down with a 2% margin, within both token budgets. `amounts` are those of `unit * weight`. */
export function proWeightMultiplier(unit: bigint, amounts: readonly { amountX: bigint; amountY: bigint }[], x: bigint, y: bigint): bigint | null {
  if (unit <= 0n || !amounts.length || x < 0n || y < 0n || amounts.some(a => a.amountX < 0n || a.amountY < 0n)) return null;
  const totalX = amounts.reduce((n, a) => n + a.amountX, 0n), totalY = amounts.reduce((n, a) => n + a.amountY, 0n);
  if (totalX === 0n && totalY === 0n) return null;
  let numerator = totalX > 0n ? x : y, denominator = totalX > 0n ? totalX : totalY;
  if (totalY > 0n && y * denominator < numerator * totalY) { numerator = y; denominator = totalY; }
  const multiplier = unit * numerator * 98n / (denominator * 100n);
  return multiplier > 0n ? multiplier : null;
}

/** Balance capital for the stepped shape, not 50/50; fees never join this swap. Price is the exact Q128 pool ratio. */
export function proShapeSwap(x: bigint, y: bigint, amounts: readonly { amountX: bigint; amountY: bigint }[], priceNumerator: bigint, priceDenominator: bigint) {
  if (x < 0n || y < 0n || priceNumerator <= 0n || priceDenominator <= 0n || amounts.some(a => a.amountX < 0n || a.amountY < 0n)) return null;
  const rx = amounts.reduce((n, a) => n + a.amountX, 0n), ry = amounts.reduce((n, a) => n + a.amountY, 0n);
  const denominator = ry * priceDenominator + rx * priceNumerator;
  if (denominator <= 0n) return null;
  const delta = x * ry - y * rx;
  const amountIn = delta >= 0n ? delta * priceDenominator / denominator : -delta * priceNumerator / denominator;
  return { swapForY: delta >= 0n, amountIn };
}

/** The swap's price-step accounts trimmed to those the quote crosses plus `margin` spare, in the same order; null when nothing is saved. Never changes the quote. */
export function proSwapArrays<T>(arrays: readonly T[], consumed: number, margin: number): T[] | null {
  if (!Number.isSafeInteger(consumed) || !Number.isSafeInteger(margin) || consumed < 0 || margin < 0) return null;
  const keep = Math.max(1, consumed) + margin;
  return keep < arrays.length ? arrays.slice(0, keep) : null;
}

/** Harvests preserve every range; exits empty every range, never just slot zero. */
export function proSlotsMatch(before: readonly (ProRange & { unlockedLiquidity: bigint; permanentLockedLiquidity: bigint; vestingLiquidity: bigint })[], after: typeof before, mode: "harvest" | "exit") {
  return before.length === after.length && before.every((s, i) => {
    const next = after[i];
    return !!next && next.tickLowerId === s.tickLowerId && next.tickUpperId === s.tickUpperId && (mode === "exit"
      ? next.unlockedLiquidity === 0n && next.permanentLockedLiquidity === 0n && next.vestingLiquidity === 0n
      : next.unlockedLiquidity === s.unlockedLiquidity && next.permanentLockedLiquidity === s.permanentLockedLiquidity && next.vestingLiquidity === s.vestingLiquidity);
  });
}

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
