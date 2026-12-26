/** Percent shortcuts leave the quoted reserve available; zero room never borrows from it. */
export function depositPortion(available: bigint, reserve: bigint, percent: bigint): bigint {
  const room = available - (reserve > 0n ? reserve : 0n);
  const cap = room <= 0n ? 0n : room < 5_000_000_000n ? room : 5_000_000_000n;
  const pct = percent < 0n ? 0n : percent > 100n ? 100n : percent;
  return cap * pct / 100n;
}

/** Integer USDC budget: the desired deposit is never taken out of the operations reserve. */
export function depositFunding(wanted: bigint, reserve: bigint, available: bigint) {
  const total = wanted + (reserve > 0n ? reserve : 0n);
  const missing = total > available ? total - available : 0n;
  // Round only the missing dollars upward; never add a fixed or percentage buffer.
  const buy = ((missing + 999_999n) / 1_000_000n) * 1_000_000n;
  return { total, missing, buy };
}

/** Only Coinbase play purchases: extra funds stay in the wallet, never increase the stake. */
export function coinbasePlayFunding(missing: bigint, stake: bigint) {
  if (missing <= 0n) return { cushion: 0n, buy: 0n };
  const cushion = stake === 5_000_000n ? 2_000_000n : 0n;
  return { cushion, buy: ((missing + cushion + 999_999n) / 1_000_000n) * 1_000_000n };
}

/** Only the Coinbase return may absorb a larger shortfall, within the user's reviewed upper limit. */
export function fundedDeposit(wanted: bigint, available: bigint, reserve: bigint): bigint | null {
  const room = available - reserve;
  const fit = room < wanted ? room : wanted;
  return fit >= 500_000n ? fit : null;
}

const KEY = "boveda:coinbase-deposit-return:v1";
type ReturnIntent = { owner: string; wallet: string; vaultId: string; amount: string; at: number; started?: boolean };
/** A same-tab continuation hint, NOT authentication or signing authority. Never survives an account mismatch. */
export function rememberCoinbaseDeposit(owner: string, wallet: string, vaultId: string, amount: string) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ owner, wallet, vaultId, amount, at: Date.now() })); } catch { /* Manual review remains available. */ }
}
export function canContinueCoinbaseDeposit(owner: string | null, wallet: string, vaultId: string, amount: string): boolean {
  try {
    const r = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as ReturnIntent | null;
    const match = r && r.owner === owner && r.wallet === wallet && r.vaultId === vaultId && r.amount === amount && r.at <= Date.now() && Date.now() - r.at < 30 * 60_000;
    if (!match) { sessionStorage.removeItem(KEY); return false; }
    return r.started !== true;
  } catch { return false; }
}
/** Mark before any async work, so reloads and duplicate mounts cannot automatically send a second payment. */
export function beginCoinbaseDeposit(owner: string | null, wallet: string, vaultId: string, amount: string): boolean {
  if (!canContinueCoinbaseDeposit(owner, wallet, vaultId, amount)) return false;
  try {
    const r = JSON.parse(sessionStorage.getItem(KEY)!) as ReturnIntent;
    sessionStorage.setItem(KEY, JSON.stringify({ ...r, started: true }));
    return true;
  } catch { return false; }
}