// Picks the wallet the app uses for the signed-in account. The account's own protected wallet
// always wins: a browser wallet extension can auto-connect and appear first in the signer list
// even when it belongs to nobody on this account, which made reads fail as "not your wallet".
// Otherwise only a signer that is linked to this account is used (external-wallet sign-in).
type LinkedAccount = { type: string; address?: string; chainType?: string; walletClientType?: string };

export function sessionWalletAddress(signers: readonly { address: string }[], authenticated: boolean, linked: readonly LinkedAccount[] | undefined): string | null {
  if (!authenticated) return null;
  const own = linked?.find((a) => a.type === "wallet" && a.chainType === "solana" && (a.walletClientType === "privy" || a.walletClientType === "privy-v2") && typeof a.address === "string");
  if (own?.address) return own.address;
  const mine = signers.find((s) => linked?.some((a) => a.type === "wallet" && a.address === s.address));
  return mine?.address ?? null;
}
