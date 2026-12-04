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

/** Classify locally, never display/log the provider error (it may contain secret input). */
export function walletImportFailure(error: unknown, stage: "import" | "enable" | "verify", en: boolean): string {
  const message = error instanceof Error ? error.message : "";
  if (stage !== "import") return en
    ? "The wallet was imported, but Autopilot authorization could not be verified. Try Authorize Autopilot again. No funds were moved. Reference: AUTH."
    : "La billetera se importó, pero no se pudo verificar la autorización del piloto automático. Vuelve a intentar Autorizar piloto automático. No se movieron fondos. Referencia: AUTH.";
  if (/only supported for TEE execution|imports require TEE wallet execution mode/i.test(message)) return en
    ? "Privy reports that this session is not using TEE. Close the app, reopen it and sign in again. Reference: TEE."
    : "Privy indica que esta sesión no está usando TEE. Cierra la app, vuelve a abrirla e inicia sesión de nuevo. Referencia: TEE.";
  if (/must be authenticated|missing access token/i.test(message)) return en
    ? "Your secure session expired. Sign in again before importing. Reference: SESSION."
    : "Tu sesión segura venció. Inicia sesión de nuevo antes de importar. Referencia: SESSION.";
  if (/timeout|timed out|failed to fetch|network error/i.test(message)) return en
    ? "Privy did not respond in time. Check your connection and reopen the app to check the wallet before retrying. Reference: CONNECTION."
    : "Privy no respondió a tiempo. Revisa tu conexión y vuelve a abrir la app para comprobar la billetera antes de reintentar. Referencia: CONNECTION.";
  if (/user exited|user rejected|cancelled|canceled/i.test(message)) return en
    ? "The import was cancelled. Autopilot was not activated. Reference: CANCELLED."
    : "Se canceló la importación. El piloto automático no se activó. Referencia: CANCELLED.";
  return en
    ? "The import could not be confirmed. Reopen the app to check the wallet before retrying. No funds were moved. Share only this reference with support, never your key: IMPORT."
    : "No se pudo confirmar la importación. Vuelve a abrir la app para comprobar la billetera antes de reintentar. No se movieron fondos. Comparte solo esta referencia con soporte, nunca tu llave: IMPORT.";
}