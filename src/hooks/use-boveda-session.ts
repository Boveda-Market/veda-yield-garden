import { createContext, useContext } from "react";

export type AccountSecurity = {
  email: string | null;
  passkeyCount: number;
  enrolledMfa: Array<"sms" | "totp" | "passkey">;
  availableMfa: Array<"sms" | "totp" | "passkey">;
  hasEmbeddedWallet: boolean;
  message: string | null;
  linkEmail: () => void;
  updateEmail: () => void;
  linkPasskey: () => void;
  /** Removes every Face ID / fingerprint sign-in; undefined when it is the only sign-in method left. */
  unlinkPasskeys?: (() => Promise<void>) | undefined;
  manageMfa: () => Promise<void>;
};

export type SignStage = "connecting" | "signing" | "sending";
export type SignAndSendOptions = { onStage?: (stage: SignStage) => void; signal?: AbortSignal };

export type BovedaSession = {
  ready: boolean;
  /** True only once the secure session has really finished loading (ready may turn true early so buttons never freeze). */
  sessionKnown?: boolean;
  authenticated: boolean;
  userId: string | null;
  /** Privy account creation time, used only to reconcile visitor deposit drafts. */
  accountCreatedAt?: number | null;
  label: string;
  walletAddress: string | null;
  /** Derived from verified Privy accounts and the selected wallet, never browser flags. */
  beginnerGuides?: boolean;
  externalWallet?: boolean;
  /** Own-wallet accounts only: what is still missing before deposits (key, email). Display and routing; the server re-checks. */
  advancedSetup?: import("@/lib/advanced-wallet").AdvancedSetup | null;
  /** Short address this own-wallet session belongs to while the extension offers a different one. */
  walletMismatch?: string | null;
  /** Signs out, disconnects the extension and opens the wallet sign-in again. */
  switchWallet?: (() => Promise<void>) | undefined;
  /** True while the account's protected wallet is being created after sign-in. */
  creatingWallet?: boolean;
  /** Display-only login cadence; never an authorization. */
  loginCount?: number;
  error: string | null;
  /** Hides the current sign-in message. */
  clearError?: () => void;
  login: (method: "email" | "google" | "wallet" | "passkey") => void;
  /** Strict callers need a rejected promise to keep a failed sign-out retryable. */
  logout: (options?: { throwOnError?: boolean }) => Promise<void>;
  /** Asks the connected wallet to sign and send; resolves to the base58 signature. */
  signAndSend: (transaction: Uint8Array, options?: SignAndSendOptions) => Promise<string>;
  /** Why market operations are blocked: external wallets are read-only, the treasury never trades. */
  tradeBlock?: "external" | "treasury" | null;
  /** Operator-only signer for treasury payouts; never used by market flows. */
  signAndSendAdmin?: ((transaction: Uint8Array, options?: SignAndSendOptions) => Promise<string>) | undefined;
  /** Asks the connected wallet to sign only (no broadcast); resolves to the signed bytes. */
  signOnly?: (transaction: Uint8Array, opts?: { quick?: boolean }) => Promise<Uint8Array>;
  /** Asks the connected wallet to sign a plain text message (no funds move); resolves to base58. */
  signMessage?: (message: string) => Promise<string>;
  /** Opens the card/exchange purchase flow to receive USDC in the user's wallet. */
  buyUsdc?: (amountUsd?: number) => Promise<void>;
  /** Opens the card purchase flow to receive native SOL for network costs. */
  buySol?: (solAmount?: string) => Promise<void>;
  getAccessToken?: () => Promise<string | null>;
  security?: AccountSecurity;
  /** Opens Privy's secure private-key export; only for Privy-created wallets. */
  exportWallet?: (() => Promise<void>) | undefined;
  /** Client-only Privy SDK import. Never call a server function with the private key. */
  importWallet?: ((privateKey: string) => Promise<void>) | undefined;
  /** Autopilot permission on the embedded wallet (rebalance-only delegated signer); absent for external wallets. */
  autopilot?: { grant: () => Promise<void>; revoke: () => Promise<void> } | undefined;
};

// The preview can reload this module before the lazy Privy provider reloads.
// Keep only the React context identity stable in development, never a session
// value; authentication still comes exclusively from the mounted provider.
const contextRegistry = globalThis as typeof globalThis & {
  __bovedaSessionContext?: ReturnType<typeof createContext<BovedaSession | null>>;
};
export const BovedaSessionContext = import.meta.env.DEV
  ? (contextRegistry.__bovedaSessionContext ??= createContext<BovedaSession | null>(null))
  : createContext<BovedaSession | null>(null);

export function useBovedaSession() {
  const session = useContext(BovedaSessionContext);
  if (!session) throw new Error("Bóveda Market session provider is missing");
  return session;
}