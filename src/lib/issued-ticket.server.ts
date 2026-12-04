/** Server-issued HMAC tickets bind a provider resource id (order, shift…) to the Privy user it was prepared for, so status lookups stay owner-scoped without storing state. */
const enc = new TextEncoder();
let keyP: Promise<CryptoKey> | null = null;

function key() {
  if (!keyP) {
    const secret = process.env["PRIVY_APP_SECRET"];
    if (!secret) throw new Error("ticket key missing");
    keyP = crypto.subtle.importKey("raw", enc.encode(`boveda-ticket-v1:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  }
  return keyP;
}

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export async function issueTicket(kind: string, privyUserId: string, id: string): Promise<string> {
  return b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(`${kind}\n${privyUserId}\n${id}`)));
}

export async function ticketValid(kind: string, privyUserId: string, id: string, ticket: string): Promise<boolean> {
  const expected = await issueTicket(kind, privyUserId, id);
  if (expected.length !== ticket.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ ticket.charCodeAt(i);
  return diff === 0;
}

/** Opaque, stable row key for anonymous visitors so stored ids cannot be replayed as browser ids. */
export async function visitorKey(visitorId: string): Promise<string> {
  return (await issueTicket("visitor", "-", visitorId)).slice(0, 32);
}
