import { ed25519 } from "@noble/curves/ed25519.js";
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
/** SideShift's legacy secret or Ed25519 seed; credentials never leave server calls. */
export function sideshiftAuth(secret: string, method: string, path: string, body: string, now = Date.now()): Record<string, string> {
  if (secret.length === 32) return { "x-sideshift-secret": secret };
  const seedHex = secret.replace(/^0x/, "");
  if (!/^[0-9a-fA-F]{64}$/.test(seedHex)) throw new Error("La recepción no está disponible ahora.");
  const seed = Uint8Array.from(seedHex.match(/.{2}/g) ?? [], (s) => parseInt(s, 16));
  const timestamp = String(now);
  const signature = ed25519.sign(new TextEncoder().encode(timestamp + method.toUpperCase() + path + body), seed);
  return { "x-sideshift-key": hex(ed25519.getPublicKey(seed)), "x-sideshift-timestamp": timestamp, "x-sideshift-signature": hex(signature) };
}
