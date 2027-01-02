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
/** Per-position fee mode switch: presence means autocompound; absence keeps the default swap-to-quote harvest. */
export const customCompoundKey = (position: string) => `autopilot:compound:${position}`;

export const WSOL_MINT = "So11111111111111111111111111111111111111112";
export const DLMM_PRO_PROGRAM = "dPro1D5wiqnGMH8vMDG23jh35btTHoWdyqXjqkqxe8n";

export type CustomQuote = "USDC" | "SOL";
export type CustomFeeMode = "harvest" | "compound";
export type CustomBlock = "quote" | "token" | "rewards" | "status" | "locked" | "pro" | "permission";
export type CustomPosition = {
  position: string; pool: string; program: "dlmm" | "dlmm-pro";
  /** Pair label such as «AINN / SOL»; short addresses when the market name is unavailable. */
  pair: string;
  quote: CustomQuote | null;
  outOfRange: boolean; paused: boolean;
  feeMode?: CustomFeeMode;
  /** Classic allocated range, not the number of funded bins. */
  lowerBinId?: number;
  upperBinId?: number;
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

/** Step Take Profit never spends network fees on dust: smallest guaranteed money-side harvest worth a transaction. */
export const CUSTOM_STEP_HARVEST_MIN: Record<CustomQuote, bigint> = { SOL: 5_000_000n, USDC: 1_000_000n };

/**
 * Routine fee harvest (owner rule 2027-01-02): between recentres, a position in «Swap fees» mode sells its pending fees to
 * the money side as soon as they reach CUSTOM_STEP_HARVEST_MIN, so a falling token cannot erode them. Liquidity stays open.
 * The key stores the last try; each position is simulated at most once per wait, whatever the outcome.
 */
export const customFeeHarvestKey = (position: string) => `autopilot:fee-harvest:${position}`;
export const CUSTOM_FEE_HARVEST_WAIT_MS = 10 * 60_000;
/** Receipt prefix that tells a routine harvest apart from a recentre when its signature confirms. */
export const CUSTOM_FEE_HARVEST_RESULT = "Cosecha automática";

/** Automatic surplus swap: smallest token leftover outside the ranges worth its own transaction (dollars). */
export const CUSTOM_SURPLUS_MIN_USD = 0.5;

export type CustomHarvestPlan = {
  /** Token-side fees are always sold separately to the money side; they never re-enter the range. */
  feeX: bigint;
  feeY: bigint;
  /** Net swap of the capital alone, after both fee amounts have been separated. */
  swapForY: boolean;
  amountIn: bigint;
};
/**
 * Fees are harvested, never returned to the range. `x`/`y` are everything the position pays out (capital + fees, raw units),
 * `price` is money-side units per coin unit. Token fees have their own X→Y swap, so a capital swap can never buy them back.
 */
export function customHarvestPlan(x: bigint, y: bigint, feeX: bigint, feeY: bigint, price: number): CustomHarvestPlan | null {
  if (!(price > 0) || !Number.isFinite(price) || x < 0n || y < 0n || feeX < 0n || feeY < 0n || feeX > x || feeY > y) return null;
  const capitalX = x - feeX, capitalY = y - feeY;
  const total = Number(capitalX) * price + Number(capitalY);
  if (total <= 0) return null;
  const need = (Number(capitalX) * price - Number(capitalY)) / 2;
  // Only a tiny capital imbalance may skip its swap; token fees still get their own conversion.
  if (Math.abs(need) < total / 1000) return { feeX, feeY, swapForY: true, amountIn: 0n };
  if (need > 0) { const inX = BigInt(Math.floor(need / price)); return { feeX, feeY, swapForY: true, amountIn: inX > capitalX ? capitalX : inX }; }
  const inY = BigInt(Math.floor(-need));
  return { feeX, feeY, swapForY: false, amountIn: inY > capitalY ? capitalY : inY };
}
/** Chooses between harvesting fees to the money side («harvest») or folding all claimed fees back into the range («compound»). */
export function customRebalancePlan(x: bigint, y: bigint, feeX: bigint, feeY: bigint, price: number, feeMode: CustomFeeMode = "harvest"): CustomHarvestPlan | null {
  if (feeX < 0n || feeY < 0n || feeX > x || feeY > y) return null;
  return feeMode === "compound" ? customHarvestPlan(x, y, 0n, 0n, price) : customHarvestPlan(x, y, feeX, feeY, price);
}
/** Claimed fees reinvested into the new range, valued in dollars for receipts when the SOL price is known. */
export function customCompoundedUsd(feeX: bigint, feeY: bigint, price: number, quote: CustomQuote, solUsd: number | null): string | undefined {
  if ((feeX <= 0n && feeY <= 0n) || !(price > 0) || !Number.isFinite(price)) return undefined;
  const usd = customUsd(Number(feeX) * price + Number(feeY), quote, solUsd);
  return usd !== null && usd > 0 ? usd.toFixed(2) : undefined;
}
/** A fee quote rounded to zero cannot be sold: fold that dust into capital, preserving money-side harvest. */
export function customHarvestAfterFeeQuote(plan: CustomHarvestPlan, x: bigint, y: bigint, price: number, feeOutMin: bigint): CustomHarvestPlan | null {
  if (feeOutMin < 0n) return null;
  return plan.feeX > 0n && feeOutMin === 0n ? customHarvestPlan(x, y, 0n, plan.feeY, price) : plan;
}
/** Guaranteed money-side harvest: money-side fees plus the minimum quoted output of the token-fee swap. */
export function customHarvestAmount(plan: CustomHarvestPlan, feeOutMin: bigint) {
  return plan.feeY + (feeOutMin > 0n ? feeOutMin : 0n);
}
/** Capital that returns to the range after the capital swap's guaranteed minimum; no deliberate 1% token leftover. */
export function customHarvestDeposit(plan: CustomHarvestPlan, x: bigint, y: bigint, outMin: bigint): { depX: bigint; depY: bigint } | null {
  if (outMin < 0n || plan.amountIn < 0n || plan.feeX < 0n || plan.feeY < 0n || plan.feeX > x || plan.feeY > y) return null;
  const capitalX = x - plan.feeX, capitalY = y - plan.feeY;
  const depX = plan.swapForY ? capitalX - plan.amountIn : capitalX + outMin;
  const depY = plan.swapForY ? capitalY + outMin : capitalY - plan.amountIn;
  if (depX < 0n || depY < 0n || (depX === 0n && depY === 0n)) return null;
  return { depX, depY };
}
/** Harvest shown on receipts: money-side amount, its symbol and dollars when the SOL price is known. */
export function customHarvested(harvest: bigint, quote: CustomQuote, solUsd: number | null): { amount: string; symbol: CustomQuote; usd?: string } | null {
  if (harvest <= 0n) return null;
  const amount = quote === "USDC" ? (Number(harvest) / 1e6).toFixed(2) : (Number(harvest) / 1e9).toFixed(6);
  const usd = customUsd(Number(harvest), quote, solUsd);
  return { amount, symbol: quote, ...(usd !== null ? { usd: usd.toFixed(2) } : {}) };
}
