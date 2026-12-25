// Account login keeps its protected wallet; wallet-only accounts keep their linked external
// signer even if an earlier all-users configuration created an extra embedded wallet.
// Never select an auto-connected extension that is not linked to the authenticated account.
type LinkedAccount = { type: string; address?: string; chainType?: string; walletClientType?: string; imported?: boolean };

export const SOLANA_CREATE_ON_LOGIN = "users-without-wallets" as const;

export function sessionWalletAddress(signers: readonly { address: string }[], authenticated: boolean, linked: readonly LinkedAccount[] | undefined): string | null {
  if (!authenticated) return null;
  const accountLogin = linked?.some((a) => a.type === "google_oauth" || a.type === "email" || a.type === "passkey");
  const external = linked?.filter((a) => a.type === "wallet" && a.chainType === "solana" && a.walletClientType !== "privy" && a.walletClientType !== "privy-v2" && typeof a.address === "string") ?? [];
  // Wait for the original signer, rather than briefly displaying a different empty wallet.
  if (!accountLogin && external.length) return signers.find((s) => external.some((a) => a.address === s.address))?.address ?? null;
  const protectedWallets = linked?.filter((a) => a.type === "wallet" && a.chainType === "solana" && (a.walletClientType === "privy" || a.walletClientType === "privy-v2") && typeof a.address === "string") ?? [];
  // An own wallet whose key was connected keeps its address after an email is linked, never an older spare wallet.
  const own = protectedWallets.find((a) => a.imported === true || external.some((e) => e.address === a.address)) ?? protectedWallets[0];
  if (own?.address) return own.address;
  const mine = signers.find((s) => linked?.some((a) => a.type === "wallet" && a.address === s.address));
  return mine?.address ?? null;
}
