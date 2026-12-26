/** Public Coinbase status only: never send wallet, account or payment details. */
export const COINBASE_STATUS_URL = "https://status.coinbase.com/api/v2/incidents/unresolved.json";
export const COINBASE_STATUS_PAGE = "https://status.coinbase.com";
export const COINBASE_STATUS_INTERVAL = 60_000;
const record = (value: unknown): Record<string, unknown> | null => value != null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;

/** Ignore unrelated networks, resolved incidents and malformed responses. */
export function hasCoinbaseFundingDelay(value: unknown): boolean {
  const incidents = record(value)?.["incidents"];
  if (!Array.isArray(incidents)) return false;
  return incidents.some((value: unknown) => {
    const incident = record(value);
    if (!incident || !["investigating", "identified", "monitoring"].includes(String(incident["status"]))) return false;
    const name = typeof incident["name"] === "string" ? incident["name"] : "";
    // Solana transfers are the arrival path even when buys themselves are unaffected.
    if (/\bsolana\b/i.test(name) && /send|receiv|transfer|network.*(?:outage|unavailable|disabled)/i.test(name)) return true;
    // Only explicitly global purchase/onramp incidents, never another chain's USDC transfers.
    return /\b(purchases?|buys?|buying|onramp|on-ramp)\b/i.test(name) && /delay|disabled|degrad|outage|unavailable|issue/i.test(name) && !/\b(ethereum|base|polygon|sei|seievm|arbitrum|optimism|avalanche)\b/i.test(name);
  });
}

export async function readCoinbaseFundingDelay(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(COINBASE_STATUS_URL, { credentials: "omit", referrerPolicy: "no-referrer", signal: signal ?? AbortSignal.timeout(5_000) });
    return response.ok && hasCoinbaseFundingDelay(await response.json());
  } catch { return false; }
}
