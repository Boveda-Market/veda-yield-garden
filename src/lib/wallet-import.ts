import bs58 from "bs58";
import { ed25519 } from "@noble/curves/ed25519.js";

/** Validate locally; never return, persist or log the key. Buffers are wiped on every path. */
export function validateImportKey(privateKey: string, expectedAddress: string): "valid" | "invalid" | "different_wallet" {
  let bytes: Uint8Array | undefined;
  let seed: Uint8Array | undefined;
  try {
    if (!privateKey || privateKey.length > 100) return "invalid";
    bytes = bs58.decode(privateKey);
    if (bytes.length !== 64) return "invalid";
    seed = bytes.slice(0, 32);
    const publicKey = ed25519.getPublicKey(seed);
    if (publicKey.some((byte, index) => byte !== bytes?.[index + 32])) return "invalid";
    return bs58.encode(publicKey) === expectedAddress ? "valid" : "different_wallet";
  } catch { return "invalid"; }
  finally { bytes?.fill(0); seed?.fill(0); }
}