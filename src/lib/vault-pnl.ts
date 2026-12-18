import type { MeteoraRecord } from "./meteora-history";
import { sinceDeposit, type VaultFlow } from "./since-deposit";

/** Use wallet cash deltas only when every touched record/token belongs to this vault.
 * Cross-vault swaps/rebalances cannot safely allocate that delta to either side. */
export function vaultPnl(pools: readonly string[], flows: VaultFlow[], records: MeteoraRecord[], prices: Record<string, number | null | undefined>, valueUsd: number | null, complete: boolean) {
  if (!complete || !pools.length || valueUsd === null || !Number.isFinite(valueUsd) || valueUsd < 0) return null;
  const allowed = new Set(pools);
  // Some zero-fee rebalances have no position event. Their cash delta cannot
  // be attributed to a pool; do not silently omit an economically nonzero flow.
  if (flows.some((f) => !records.some((r) => r.signature === f.signature) && (BigInt(f.cashMicro) !== 0n || f.tokens.some((t) => BigInt(t.raw) !== 0n)))) return null;
  const signatures = new Set(records.filter((r) => allowed.has(r.pool)).map((r) => r.signature));
  if (!signatures.size) return null;
  const selected = flows.filter((f) => signatures.has(f.signature));
  if ([...signatures].some((s) => !selected.some((f) => f.signature === s))) return null;
  if (selected.some((f) => f.tokens.some((t) => !allowed.has(t.pool)) || records.some((r) => r.signature === f.signature && !allowed.has(r.pool)))) return null;
  const result = sinceDeposit(selected, records.filter((r) => allowed.has(r.pool)), prices, BigInt(Math.round(valueUsd * 1e6)));
  return result && result.depositedMicro > 0n ? result : null;
}