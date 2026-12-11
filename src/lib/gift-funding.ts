/** Display-only budget check; the server still verifies live funds before preparing a payment. */
export function giftFundingShortfall(total: bigint | null, available: bigint | null): bigint | null {
  if (total === null || available === null) return null;
  return total > available ? total - available : 0n;
}