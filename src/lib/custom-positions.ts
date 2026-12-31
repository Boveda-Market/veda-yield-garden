/**
 * Owner's test bench: positions this wallet opened by itself on Meteora (outside the catalog) that Autopilot keeps centred.
 * Never part of the public catalog; every server path re-checks the wallet against this list.
 */
export const CUSTOM_AUTOPILOT_WALLETS: readonly string[] = ["8Jp2KwLmcEuu3iNbWHpr77mHY6fnFHTJuWAwa6nG5P91"];
export const isCustomAutopilotWallet = (wallet: string | null | undefined) => !!wallet && CUSTOM_AUTOPILOT_WALLETS.includes(wallet);

/** One vault id for every self-opened position: receipts stay parseable (·v=custom) and the position address names the pool. */
export const CUSTOM_VAULT_ID = "custom";
/** Per-position pause switch, stored beside the Autopilot clocks (service-role only). */
export const customPauseKey = (position: string) => `autopilot:paused:${position}`;

export const WSOL_MINT = "So11111111111111111111111111111111111111112";
export const DLMM_PRO_PROGRAM = "dPro1D5wiqnGMH8vMDG23jh35btTHoWdyqXjqkqxe8n";

export type CustomQuote = "USDC" | "SOL";
export type CustomBlock = "quote" | "token" | "rewards" | "status" | "locked" | "pro" | "permission";
export type CustomPosition = {
  position: string; pool: string; program: "dlmm" | "dlmm-pro";
  /** Pair label such as «AINN / SOL»; short addresses when the market name is unavailable. */
  pair: string;
  quote: CustomQuote | null;
  outOfRange: boolean; paused: boolean;
  protection?: import("./custom-protection").CustomProtection | null;
  /** Why Autopilot cannot keep this position centred; absent when it can. */
  blocked?: CustomBlock;
};

/** Which side of the pair is the money side Autopilot understands: dollars or SOL. Anything else is not maintained. */
export function customQuote(mintX: string, mintY: string, usdc: string): CustomQuote | null {
  if (mintY === usdc) return "USDC";
  if (mintY === WSOL_MINT) return "SOL";
  // Pools listed the other way round (dollars or SOL as the first coin) are left alone: their price is inverted.
  void mintX;
  return null;
}

/**
 * The pair's other coin must be one nobody can freeze or mint at will, with no transfer extensions.
 * Dollars and SOL themselves are exempt (they are the money side).
 */
export function customTokenSafe(m: { freezeAuthority: boolean; mintAuthority: boolean; token2022: boolean; extensionsSafe: boolean }) {
  return !m.freezeAuthority && !m.mintAuthority && (!m.token2022 || m.extensionsSafe);
}

/** Dollars from a raw money-side amount; null when the SOL price is unknown (never guessed). */
export function customUsd(raw: number, quote: CustomQuote, solUsd: number | null): number | null {
  if (!Number.isFinite(raw)) return null;
  if (quote === "USDC") return raw / 1e6;
  return solUsd !== null && Number.isFinite(solUsd) && solUsd > 0 ? (raw / 1e9) * solUsd : null;
}

/**
 * Self-opened positions are checked every 2 minutes (monitor job «owner») and re-centred when two checks in a row see
 * them out of range. The wait sits just under the 2-minute cadence so scheduler jitter never costs a third check;
 * catalog vaults keep AUTOPILOT_WAIT_MS.
 */
export const CUSTOM_WAIT_MS = 100_000;

export type CustomHarvestPlan = { harvest: bigint; swapForY: boolean; amountIn: bigint };
/**
 * Fees are harvested, never returned to the range. `x`/`y` are everything the position pays out (capital + fees, raw units),
 * `price` is money-side units per coin unit. `harvest` is the money-side amount that must stay in the wallet (money-side fees
 * plus the coin fees at the pool price); the single in-pool swap both converts the coin fees and leaves the capital 50/50.
 */
export function customHarvestPlan(x: bigint, y: bigint, feeX: bigint, feeY: bigint, price: number): CustomHarvestPlan | null {
  if (!(price > 0) || !Number.isFinite(price) || x < 0n || y < 0n || feeX < 0n || feeY < 0n || feeX > x || feeY > y) return null;
  const harvest = feeY + BigInt(Math.floor(Number(feeX) * price));
  const total = Number(x) * price + Number(y);
  const need = (Number(x) * price - Number(y) + Number(harvest)) / 2;
  // A swap under 0.1% of the position is skipped when the money side already covers the harvest.
  if (Math.abs(need) < total / 1000 && y >= harvest) return { harvest, swapForY: true, amountIn: 0n };
  if (need > 0) { const inX = BigInt(Math.floor(need / price)); return { harvest, swapForY: true, amountIn: inX > x ? x : inX }; }
  const inY = BigInt(Math.floor(-need));
  return { harvest, swapForY: false, amountIn: inY > y ? y : inY };
}
/** Capital that returns to the range after the swap's guaranteed minimum, with the harvest held back; null when it cannot be covered. */
export function customHarvestDeposit(plan: CustomHarvestPlan, x: bigint, y: bigint, outMin: bigint): { depX: bigint; depY: bigint } | null {
  const depX = plan.swapForY ? x - plan.amountIn : x + outMin;
  const depY = (plan.swapForY ? y + outMin : y - plan.amountIn) - plan.harvest;
  if (depX < 0n || depY < 0n || (depX === 0n && depY === 0n)) return null;
  return { depX: depX * 99n / 100n, depY: depY * 99n / 100n };
}
/** Harvest shown on receipts: money-side amount, its symbol and dollars when the SOL price is known. */
export function customHarvested(harvest: bigint, quote: CustomQuote, solUsd: number | null): { amount: string; symbol: CustomQuote; usd?: string } | null {
  if (harvest <= 0n) return null;
  const amount = quote === "USDC" ? (Number(harvest) / 1e6).toFixed(2) : (Number(harvest) / 1e9).toFixed(6);
  const usd = customUsd(Number(harvest), quote, solUsd);
  return { amount, symbol: quote, ...(usd !== null ? { usd: usd.toFixed(2) } : {}) };
}
