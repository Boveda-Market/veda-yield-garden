import { describe, expect, it } from "vitest";
import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { prepareImportKey, validateImportKey } from "@/lib/wallet-import";

describe("private key import boundary", () => {
  it("detects Base64 automatically and normalizes it to Base58 for Privy", () => {
    const wallet = Keypair.generate();
    const encoded = btoa(String.fromCharCode(...wallet.secretKey));
    for (const value of [encoded, encoded.replace(/==$/, ""), `  ${encoded}  `]) {
      const result = prepareImportKey(value, wallet.publicKey.toBase58());
      expect(result.status).toBe("valid");
      if (result.status === "valid") expect(result.privateKey === bs58.encode(wallet.secretKey)).toBe(true);
    }
  });
  it("rejects another wallet, tampered Base64 and incomplete secrets", () => {
    const wallet = Keypair.generate();
    const other = Keypair.generate();
    const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
    expect(validateImportKey(encode(other.secretKey), wallet.publicKey.toBase58())).toBe("different_wallet");
    const tampered = wallet.secretKey.slice();
    tampered[63] = (tampered[63] ?? 0) ^ 1;
    expect(validateImportKey(encode(tampered), wallet.publicKey.toBase58())).toBe("invalid");
    expect(validateImportKey(encode(wallet.secretKey.slice(0, 32)), wallet.publicKey.toBase58())).toBe("invalid");
    expect(validateImportKey("/".repeat(86) + "==", wallet.publicKey.toBase58())).toBe("invalid");
  });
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