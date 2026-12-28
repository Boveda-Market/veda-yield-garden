import { z } from "zod";

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const solanaAddressSchema = z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
export const realWalletInput = z.object({ wallet: solanaAddressSchema }).strict();

// Independent of the illustrative APYs used only in Prueba.
// `swapDecimals` marks a validated classic SPL token that Mi Billetera may swap against USDC; omit it until validated.
export const CHAIN_POOLS = [
  { id: "sol", kind: "damm", pool: "8Pm2kZpnxD3hoMmt4bjStX2Pw2Z9abpbHzZxMPqxPmie", mint: "So11111111111111111111111111111111111111112", symbol: "SOL", decimals: 9, swapDecimals: 9 },
  { id: "met", kind: "damm", pool: "BnztueWcXv93mgW7yJe8WYpnCxpz34nujPhfjQT6SLu1", mint: "METvsvVRapdj9cFLzq4Tr43xK4tAjQfwX76z3n6mWQL", symbol: "MET", decimals: 6, swapDecimals: 6 },
  // Concentrated-liquidity (DLMM) pool: classic SPL GTA6 (9 decimals) / USDC, no farm rewards.
  { id: "gta6", kind: "dlmm", pool: "99bL7ZdcQxcrkdJDKGoGpAhqZUMYEHzhMvtNadiZJpE8", mint: "4kjruqGHDsSqkMdFfCjV7Vb62HPFhtXyWc2t6JpQzDnz", symbol: "GTA6", decimals: 9, swapDecimals: 9 },
  // DLMM DCTY (Token-2022, metadata-only extensions re-verified live on every operation, 6 decimals) / USDC, no farm rewards.
  { id: "dcty", kind: "dlmm", pool: "F7jNbQWivmiBDjzHDxQq32oWLW6cju4CdGyVw9RZV6tX", mint: "9hjBLBrc7WZW2H8UQvBAvG5WiTZotXUv2Bdcn4f4pump", symbol: "DCTY", decimals: 6, swapDecimals: 6, tokenProgram: "token2022" },
  // DLMM OFFICIAL TRUMP (classic SPL, 6 decimals) / USDC, no farm rewards.
  { id: "trump", kind: "dlmm", pool: "3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9", mint: "6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN", symbol: "TRUMP", decimals: 6, swapDecimals: 6 },
  // DLMM Coinbase Wrapped BTC (classic SPL, 8 decimals, 1:1 BTC-backed) / USDC, bin step 4, no farm rewards.
  { id: "btc", kind: "dlmm", pool: "7ubS3GccjhQY99AYNKXjNJqnXjaokEdfdV915xnCb96r", mint: "cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij", symbol: "cbBTC", decimals: 8, swapDecimals: 8 },
] as const;
/**
 * Operator-only pilot pools: never part of the public catalog, swaps, guides or announcements.
 * Every range-vault operation and position read re-checks server-side that the wallet belongs to an operator account.
 * NVDAx (NVIDIA xStock, Token-2022, 8 decimals) / USDC, bin step 10: issuer-controlled token (freeze, pause, permanent delegate),
 * accepted only through the exact live extension checks in dlmm.server.ts.
 */
export const OPERATOR_PILOT_POOLS = [
  { id: "nvda", kind: "dlmm", pool: "8Xx3VeN92DsZksHs2nXMiJUcR5JBofqmbXqacoeUTj2g", mint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh", symbol: "NVDAx", decimals: 8, tokenProgram: "token2022", pilot: true },
] as const;
/** Public pools plus operator pilots, for code that resolves a pool or vault the caller already holds. */
export const ALL_POOLS = [...CHAIN_POOLS, ...OPERATOR_PILOT_POOLS] as const;
export type ChainPoolConfig = (typeof ALL_POOLS)[number];
export const isPilotVault = (id: string) => OPERATOR_PILOT_POOLS.some((p) => p.id === id);
/** Vaults whose positions Bóveda Market can open, harvest and close. */
export const OPERABLE_VAULTS = ["sol", "met", "gta6", "dcty", "trump", "btc", "nvda"] as const;
export type OperableVault = (typeof OPERABLE_VAULTS)[number];
export const isOperableVault = (id: string): id is OperableVault => (OPERABLE_VAULTS as readonly string[]).includes(id);
export const isDlmmVault = (id: string) => ALL_POOLS.some((p) => p.id === id && p.kind === "dlmm");
export const vaultDecimals = (id: string) => ALL_POOLS.find((p) => p.id === id)?.decimals ?? 6;
export const vaultSymbol = (id: string) => ALL_POOLS.find((p) => p.id === id)?.symbol ?? "";

/** Format chain integer amounts without loss of precision or invented USD prices. */
export function tokenAmount(raw: string, decimals: number) {
  if (!/^\d+$/.test(raw) || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) throw new Error("Importe no válido");
  const digits = raw.replace(/^0+(?=\d)/, "").padStart(decimals + 1, "0");
  if (decimals === 0) return digits;
  const whole = digits.slice(0, -decimals);
  const fraction = digits.slice(-decimals).replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
}

export type ChainPosition = {
  address: string;
  vaultId: string;
  symbol: string;
  tokenAmount: string | null;
  usdcAmount: string | null;
  feeTokenAmount: string | null;
  feeUsdcAmount: string | null;
  locked: boolean;
  /** Concentrated-liquidity only: the price left the position's range, so it is not earning fees. */
  outOfRange?: boolean;
  /** Range vaults only: the price sits above the range (position is all dollars). */
  priceAbove?: boolean;
  /** Range vaults only: the position's bin range and the pool's current price bin (integer bin ids). */
  bins?: { lower: number; upper: number; active: number };
};
export type RealWalletData = {
  wallet: string;
  usdc: string;
  sol: string;
  positions: ChainPosition[];
  positionsComplete: boolean;
  /** Pilot vaults this wallet may open (operator, or a confirmed gift of that vault); display only, every operation re-checks on the server. */
  pilotVaults?: string[];
  checkedAt: string;
};

export type RealWalletResult =
  | { success: true; data: RealWalletData }
  | { success: false; error: string; busy?: true };