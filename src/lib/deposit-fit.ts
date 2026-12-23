/** Largest shortfall (micro-USDC, one cent) the deposit may absorb by shrinking instead of asking the person to add funds. */
export const DEPOSIT_DUST_MICRO = 10_000n;
const MIN_DEPOSIT_MICRO = 500_000n;

/**
 * Amount to deposit given what the person authorized and what the wallet really holds.
 * Only ever adjusts downward, and only when the gap is negligible; a real shortfall returns null so the
 * person is asked to change the amount or add funds. Never returns more than `wantedMicro`.
 */
export function fitToBalance(wantedMicro: bigint, availableMicro: bigint): bigint | null {
  if (wantedMicro <= 0n) return null;
  if (availableMicro >= wantedMicro) return wantedMicro;
  if (wantedMicro - availableMicro > DEPOSIT_DUST_MICRO || availableMicro < MIN_DEPOSIT_MICRO) return null;
  return availableMicro;
}

/** Read-only calls (quotes, simulations, balance reads) are safe to repeat; never wrap a signature or a send. */
export async function retryRead<T>(read: () => Promise<T>, ok: (value: T) => boolean = () => true, delays: readonly number[] = [800, 2_000]): Promise<T | null> {
  let last: T | null = null;
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try { last = await read(); if (ok(last)) return last; } catch { /* transient: try again */ }
    const wait = delays[attempt];
    if (wait == null) break;
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  return last;
}
