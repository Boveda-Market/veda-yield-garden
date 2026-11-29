import { createSolanaRpc, type Base64EncodedWireTransaction } from "@solana/kit";
import bs58 from "bs58";
import { VersionedTransaction } from "@solana/web3.js";

/** Public browser transport; the private read quota remains in authenticated server functions. */
export async function broadcastStrategy(bytes: Uint8Array) {
  const rpc = createSolanaRpc("https://solana-mainnet.rpc.privy.systems?privyAppId=cmw6ftcf900ge0hl0jyw3rc75");
  const base64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")) as Base64EncodedWireTransaction;
  const expected = bs58.encode(VersionedTransaction.deserialize(bytes).signatures[0] ?? new Uint8Array());
  const submitted = await rpc.sendTransaction(base64, { encoding: "base64", preflightCommitment: "confirmed", maxRetries: 3n }).send();
  if (submitted !== expected) throw new Error("Receipt mismatch");
}
export function strategyTransactionInfo(bytes: Uint8Array, wallet: string) {
  const tx = VersionedTransaction.deserialize(bytes);
  const index = tx.message.staticAccountKeys.findIndex((k) => k.toBase58() === wallet);
  const ownerSignature = index >= 0 && index < tx.message.header.numRequiredSignatures ? tx.signatures[index] : null;
  const signature = tx.signatures[0];
  if (!ownerSignature || ownerSignature.every((v) => v === 0) || !signature || signature.every((v) => v === 0)) throw new Error("No se pudo verificar tu firma.");
  return { blockhash: tx.message.recentBlockhash, signature: bs58.encode(signature) };
}
/** The wallet may add its signature only: preserve the reviewed message and every sponsor/position signature. */
export function verifyStrategySignedTransaction(prepared: Uint8Array, signed: Uint8Array, wallet: string) {
  const before = VersionedTransaction.deserialize(prepared);
  const after = VersionedTransaction.deserialize(signed);
  const a = before.message.serialize(), b = after.message.serialize();
  if (a.length !== b.length || a.some((v, i) => v !== b[i]) || signed.length > 1232) throw new Error("No se pudo verificar tu firma.");
  const owner = before.message.staticAccountKeys.findIndex((k) => k.toBase58() === wallet);
  for (let i = 0; i < before.signatures.length; i++) {
    const original = before.signatures[i], result = after.signatures[i];
    if (!result || result.every((v) => v === 0) || (i !== owner && (!original || original.some((v, j) => v !== result[j])))) throw new Error("No se pudo verificar tu firma.");
  }
  return strategyTransactionInfo(signed, wallet);
}
export function strategyBlockhash(bytes: Uint8Array) { return VersionedTransaction.deserialize(bytes).message.recentBlockhash; }
