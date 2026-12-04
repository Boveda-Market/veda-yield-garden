import { describe, expect, it } from "vitest";
import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { validateImportKey } from "@/lib/wallet-import";

describe("private key import boundary", () => {
  it("accepts only the key belonging to the currently connected wallet", () => {
    const wallet = Keypair.generate();
    const other = Keypair.generate();
    const key = bs58.encode(wallet.secretKey);
    expect(validateImportKey(key, wallet.publicKey.toBase58())).toBe("valid");
    expect(validateImportKey(key, other.publicKey.toBase58())).toBe("different_wallet");
  });
  it("refuses malformed secrets, seed phrases and tampered public-key bytes", () => {
    const wallet = Keypair.generate();
    const key = wallet.secretKey.slice();
    key[63] = (key[63] ?? 0) ^ 1;
    expect(validateImportKey(bs58.encode(key), wallet.publicKey.toBase58())).toBe("invalid");
    expect(validateImportKey("word ".repeat(12), wallet.publicKey.toBase58())).toBe("invalid");
    expect(validateImportKey("garbage", wallet.publicKey.toBase58())).toBe("invalid");
  });
  it("accepts valid encodings shortened by leading zero bytes", () => {
    const wallet = Keypair.fromSeed(new Uint8Array(32));
    expect(validateImportKey(bs58.encode(wallet.secretKey), wallet.publicKey.toBase58())).toBe("valid");
  });
});