import bs58 from "bs58";
import { ed25519 } from "@noble/curves/ed25519.js";

type ImportKeyResult = { status: "valid"; privateKey: string } | { status: "invalid" | "different_wallet" };

/** Client-only normalization for Privy. Never persist/log the result; wipe decoded buffers. */
export function prepareImportKey(privateKey: string, expectedAddress: string): ImportKeyResult {
  let bytes: Uint8Array | undefined;
  let seed: Uint8Array | undefined;
  try {
    const value = privateKey.trim();
    if (!value || value.length > 100) return { status: "invalid" };
    try { bytes = bs58.decode(value); } catch { /* Try strict standard Base64 below. */ }
    if (bytes?.length !== 64) {
      bytes?.fill(0);
      bytes = undefined;
      // A 64-byte exported secret: canonical standard Base64, padded or unpadded.
      if (!/^[A-Za-z0-9+/]{86}(==)?$/.test(value)) return { status: "invalid" };
      const padded = value.endsWith("==") ? value : `${value}==`;
      const decoded = atob(padded);
      if (btoa(decoded) !== padded) return { status: "invalid" };
      bytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0));
    }
    if (bytes.length !== 64) return { status: "invalid" };
    seed = bytes.slice(0, 32);
    const publicKey = ed25519.getPublicKey(seed);
    if (publicKey.some((byte, index) => byte !== bytes?.[index + 32])) return { status: "invalid" };
    if (bs58.encode(publicKey) !== expectedAddress) return { status: "different_wallet" };
    return { status: "valid", privateKey: bs58.encode(bytes) };
  } catch { return { status: "invalid" }; }
  finally { bytes?.fill(0); seed?.fill(0); }
}

/** Validation never exposes the normalized secret. */
export function validateImportKey(privateKey: string, expectedAddress: string): "valid" | "invalid" | "different_wallet" {
  return prepareImportKey(privateKey, expectedAddress).status;
}