import { createSolanaRpc, type Base64EncodedWireTransaction } from "@solana/kit";
import bs58 from "bs58";

// Browser-safe wire parser: @solana/web3.js failed to evaluate in Safari's lazy chunk, which the
// stale-chunk guard treated as a new version and reloaded the page mid-strategy.
function shortVec(bytes: Uint8Array, at: number) {
  let value = 0, size = 0;
  for (;;) { const b = bytes[at + size]; if (b == null || size > 2) throw new Error("No se pudo verificar tu firma."); value |= (b & 0x7f) << (7 * size); size++; if (!(b & 0x80)) return { value, size }; }
}
export function parseWireTransaction(bytes: Uint8Array) {
  const count = shortVec(bytes, 0);
  const signatures: Uint8Array[] = [];
  let at = count.size;
  for (let i = 0; i < count.value; i++, at += 64) signatures.push(bytes.slice(at, at + 64));
  const message = bytes.slice(at);
  let m = (message[0] ?? 0) & 0x80 ? 1 : 0;
  const required = message[m] ?? 0; m += 3;
  const keys = shortVec(message, m); m += keys.size;
  const accountKeys: string[] = [];
  for (let i = 0; i < keys.value; i++, m += 32) accountKeys.push(bs58.encode(message.slice(m, m + 32)));
  const recentBlockhash = bs58.encode(message.slice(m, m + 32));
  if (signatures.some((s) => s.length !== 64) || m + 32 > message.length || signatures.length !== required) throw new Error("No se pudo verificar tu firma.");
  return { signatures, message, accountKeys, required, recentBlockhash };
}

/** Public browser transport; the private read quota remains in authenticated server functions. */
export async function broadcastStrategy(bytes: Uint8Array) {
  const rpc = createSolanaRpc("https://solana-mainnet.rpc.privy.systems?privyAppId=cmw6ftcf900ge0hl0jyw3rc75");
  const base64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")) as Base64EncodedWireTransaction;
  const expected = bs58.encode(parseWireTransaction(bytes).signatures[0] ?? new Uint8Array());
  const submitted = await rpc.sendTransaction(base64, { encoding: "base64", preflightCommitment: "confirmed", maxRetries: 3n }).send();
  if (submitted !== expected) throw new Error("Receipt mismatch");
}
export function strategyTransactionInfo(bytes: Uint8Array, wallet: string) {
  const tx = parseWireTransaction(bytes);
  const index = tx.accountKeys.indexOf(wallet);
  const ownerSignature = index >= 0 && index < tx.required ? tx.signatures[index] : null;
  const signature = tx.signatures[0];
  if (!ownerSignature || ownerSignature.every((v) => v === 0) || !signature || signature.every((v) => v === 0)) throw new Error("No se pudo verificar tu firma.");
  return { blockhash: tx.recentBlockhash, signature: bs58.encode(signature) };
}
/** The wallet may add its signature only: preserve the reviewed message and every sponsor/position signature. */
export function verifyStrategySignedTransaction(prepared: Uint8Array, signed: Uint8Array, wallet: string) {
  const before = parseWireTransaction(prepared);
  const after = parseWireTransaction(signed);
  const a = before.message, b = after.message;
  if (a.length !== b.length || a.some((v, i) => v !== b[i]) || signed.length > 1232) throw new Error("No se pudo verificar tu firma.");
  const owner = before.accountKeys.indexOf(wallet);
  for (let i = 0; i < before.signatures.length; i++) {
    const original = before.signatures[i], result = after.signatures[i];
    if (!result || result.every((v) => v === 0) || (i !== owner && (!original || original.some((v, j) => v !== result[j])))) throw new Error("No se pudo verificar tu firma.");
  }
  return strategyTransactionInfo(signed, wallet);
}
export function strategyBlockhash(bytes: Uint8Array) { return parseWireTransaction(bytes).recentBlockhash; }
