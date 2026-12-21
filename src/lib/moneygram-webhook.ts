import { ed25519 } from "@noble/curves/ed25519.js";
import { z } from "zod";

/** MoneyGram signs every status notice with one Ed25519 key per environment (Stellar-style G... key). */
export const MONEYGRAM_WEBHOOK_KEYS = {
  sandbox: "GCSESAP5ILVM6CWIEGK2SDOCQU7PHVFYYT7JNKRDAQNVQWKD5YEE5ZJ4",
  production: "GD5NUMEX7LYHXGXCAD4PGW7JDMOUY2DKRGY5XZHJS5IONVHDKCJYGVCL",
} as const;
export type MoneygramEnv = keyof typeof MONEYGRAM_WEBHOOK_KEYS;
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
// Retries replay the original signed notice for about an hour, so the window must cover it.
const MAX_AGE_MS = 65 * 60_000, MAX_SKEW_MS = 5 * 60_000;

/** Base32, then drop the version byte and the two checksum bytes: the 32 bytes left are the raw key. */
export function strkeyPublicKey(strkey: string): Uint8Array {
  let bits = 0, value = 0;
  const bytes: number[] = [];
  for (const char of strkey.replace(/=+$/, "")) {
    const index = BASE32.indexOf(char);
    if (index === -1) throw new Error("invalid strkey");
    value = ((value << 5) | index) & 0xffff; bits += 5;
    if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  const raw = Uint8Array.from(bytes.slice(1, bytes.length - 2));
  if (raw.length !== 32) throw new Error("invalid strkey");
  return raw;
}

/** Split each component on its FIRST "=": base64 padding in the signature contains "=" too. */
export function parseSignatureHeader(header: string | null): { t: string; s: string } | null {
  if (!header || header.length > 400) return null;
  const parts: Record<string, string> = {};
  for (const piece of header.split(",")) { const i = piece.indexOf("="); if (i > 0) parts[piece.slice(0, i).trim()] = piece.slice(i + 1).trim(); }
  const t = parts["t"], s = parts["s"];
  return t && s && /^\d{9,11}$/.test(t) && /^[A-Za-z0-9+/]+=*$/.test(s) ? { t, s } : null;
}

/** Verifies the raw body before parsing; returns which environment signed it, or null. */
export function verifyMoneygramWebhook(header: string | null, hosts: readonly string[], rawBody: string, nowMs: number, keys: Record<string, string> = MONEYGRAM_WEBHOOK_KEYS): string | null {
  const parsed = parseSignatureHeader(header);
  if (!parsed) return null;
  const age = nowMs - Number(parsed.t) * 1000;
  if (!Number.isFinite(age) || age < -MAX_SKEW_MS || age > MAX_AGE_MS) return null;
  let signature: Uint8Array;
  try { signature = Uint8Array.from(atob(parsed.s), (c) => c.charCodeAt(0)); } catch { return null; }
  if (signature.length !== 64) return null;
  for (const [env, strkey] of Object.entries(keys)) {
    const key = strkeyPublicKey(strkey);
    for (const host of hosts) {
      try { if (ed25519.verify(signature, new TextEncoder().encode(`${parsed.t}.${host}.${rawBody}`), key)) return env; } catch { /* malformed signature for this key */ }
    }
  }
  return null;
}

/** Solana notices always carry `network`; fields without a value are omitted, never null. */
export const moneygramWebhookSchema = z.object({ transaction: z.object({
  id: z.string().min(8).max(80), network: z.string().max(12).optional(), kind: z.enum(["deposit", "withdrawal"]), status: z.string().min(1).max(60),
}).passthrough() });
