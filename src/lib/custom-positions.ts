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
