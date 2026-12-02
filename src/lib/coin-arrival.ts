import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";

/** Coins Coinbase users can bring straight into their own vault: vault id → coin shown to the user. */
export const ARRIVAL_COINS = { btc: "cbBTC", trump: "TRUMP" } as const;
export type ArrivalVault = keyof typeof ARRIVAL_COINS;
/** Coins never shown in Mi Billetera; their balance appears only on the vault card. */
export const VAULT_ONLY_COINS: readonly string[] = Object.values(ARRIVAL_COINS);
export const ARRIVAL_VAULTS = Object.keys(ARRIVAL_COINS) as ArrivalVault[];

export const coinReserveInput = z.object({ wallet: solanaAddressSchema, vault: z.enum(["btc", "trump"]), quoteOnly: z.boolean().optional() }).strict();

/** Extra coin charged over the exact-output quote so a small price move before signing never leaves the treasury short. */
export const COIN_CHARGE_BUFFER_BPS = 150n;
export function coinChargeWithBuffer(quotedIn: bigint) { return quotedIn + (quotedIn * COIN_CHARGE_BUFFER_BPS + 9_999n) / 10_000n; }

/** Browser-only hint: the user started «Traer desde Coinbase» in the app. Never proof of origin or authorization. */
export type ArrivalIntent = { at: number; done: ArrivalVault[] };
export const ARRIVAL_INTENT_MS = 30 * 24 * 60 * 60_000;
const key = (wallet: string) => `boveda:coin-arrival:${wallet}`;

export function parseIntent(raw: string | null, now: number): ArrivalIntent | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<ArrivalIntent>;
    if (typeof v.at !== "number" || now - v.at > ARRIVAL_INTENT_MS || now < v.at - 60_000) return null;
    return { at: v.at, done: Array.isArray(v.done) ? v.done.filter((d): d is ArrivalVault => d === "btc" || d === "trump") : [] };
  } catch { return null; }
}
export function readIntent(wallet: string): ArrivalIntent | null { try { return parseIntent(localStorage.getItem(key(wallet)), Date.now()); } catch { return null; } }
export function startIntent(wallet: string) {
  try { const cur = readIntent(wallet); localStorage.setItem(key(wallet), JSON.stringify({ at: Date.now(), done: cur?.done ?? [] })); window.dispatchEvent(new Event("boveda:coin-arrival")); } catch { /* storage off: card stays hidden */ }
}
export function markArrivalDone(wallet: string, vault: ArrivalVault) {
  try { const cur = readIntent(wallet); if (!cur) return; localStorage.setItem(key(wallet), JSON.stringify({ ...cur, done: [...new Set([...cur.done, vault])] })); window.dispatchEvent(new Event("boveda:coin-arrival")); } catch { /* ignore */ }
}

/** The guided card shows per coin, independently: Coinbase flow started in the app, coin detected, that vault never opened, not completed yet. */
export function showArrivalCard(intent: ArrivalIntent | null, vault: ArrivalVault, coinRaw: bigint | undefined, hasVaultPosition: boolean) {
  return !!intent && !intent.done.includes(vault) && coinRaw !== undefined && coinRaw > 0n && !hasVaultPosition;
}

/** Coin left to convert into dollars for the deposit after the reserve/activation charge is taken from the same coin. */
export function coinAfterCharge(coinRaw: bigint, chargeRaw: bigint) { return coinRaw > chargeRaw ? coinRaw - chargeRaw : 0n; }
