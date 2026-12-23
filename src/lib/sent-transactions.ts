/**
 * Signed bytes of operations this tab just sent, kept in memory only (never stored, never a new signature).
 * The server uses them to re-send the exact same operation and to tell "still on its way" from "expired, nothing moved".
 */
const sent = new Map<string, { signed: string; at: number; offered: number }>();
const KEEP = 12;
/** Blockhashes live about a minute: asking earlier only spends reads. */
const FIRST_OFFER_MS = 15_000;
const OFFER_EVERY_MS = 6_000;

export function rememberSent(signature: string, signed: string, now = Date.now()): void {
  sent.set(signature, { signed, at: now, offered: 0 });
  while (sent.size > KEEP) { const oldest = sent.keys().next().value; if (oldest == null) break; sent.delete(oldest); }
}

/** Signed bytes to attach to a status check, throttled so polling stays cheap; undefined when this tab did not send it. */
export function sentProof(signature: string, now = Date.now()): string | undefined {
  const entry = sent.get(signature);
  if (!entry || now - entry.at < FIRST_OFFER_MS || now - entry.offered < OFFER_EVERY_MS) return undefined;
  entry.offered = now;
  return entry.signed;
}

export function forgetSent(signature: string): void { sent.delete(signature); }
