// @vitest-environment node
import { describe, expect, it } from "vitest";
import { Keypair, SystemProgram, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { verifyStrategySignedTransaction } from "@/lib/strategy-broadcast";

const owner = Keypair.fromSeed(new Uint8Array(32).fill(1));
const sponsor = Keypair.fromSeed(new Uint8Array(32).fill(2));
const recipient = Keypair.fromSeed(new Uint8Array(32).fill(3));
function prepared() {
  const message = new TransactionMessage({ payerKey: sponsor.publicKey, recentBlockhash: recipient.publicKey.toBase58(), instructions: [SystemProgram.transfer({ fromPubkey: owner.publicKey, toPubkey: recipient.publicKey, lamports: 1 })] }).compileToV0Message();
  const tx = new VersionedTransaction(message); tx.sign([sponsor]); return tx;
}
describe("strategy signature integrity", () => {
  it("accepts the user's signature while preserving the sponsor signature", () => {
    const tx = prepared(); const before = tx.serialize(); tx.sign([owner]);
    expect(verifyStrategySignedTransaction(before, tx.serialize(), owner.publicKey.toBase58()).signature.length).toBeGreaterThan(64);
  });
  it("rejects a wallet response that removes the sponsor signature", () => {
    const tx = prepared(); const before = tx.serialize(); tx.sign([owner]); tx.signatures[0] = new Uint8Array(64);
    expect(() => verifyStrategySignedTransaction(before, tx.serialize(), owner.publicKey.toBase58())).toThrow();
  });
  it("rejects a wallet response that changes the reviewed message", () => {
    const tx = prepared(); const before = tx.serialize(); tx.message.recentBlockhash = owner.publicKey.toBase58(); tx.sign([owner, sponsor]);
    expect(() => verifyStrategySignedTransaction(before, tx.serialize(), owner.publicKey.toBase58())).toThrow();
  });
});