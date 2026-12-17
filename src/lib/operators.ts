import { AFFILIATE_PAYOUT_WALLET } from "./affiliate";

/** Privy accounts allowed into the /admin Control Panel besides the treasury wallet owner (locbassman@gmail.com). Server re-checks the verified token subject. */
export const OPERATOR_PRIVY_IDS: readonly string[] = ["did:privy:cmw7ztn3j01hd0glbzbcxjmpk", "did:privy:cmwc6dcut00wz0gjp7omcvb3y"];

export const isOperatorSession = (s: { walletAddress?: string | null; userId?: string | null } | null | undefined) =>
  !!s && (s.walletAddress === AFFILIATE_PAYOUT_WALLET || (!!s.userId && OPERATOR_PRIVY_IDS.includes(s.userId)));

/** Operator pilot vaults: only operator accounts trading from their own wallet, mirroring the server's isOperatorWallet (the treasury never trades). */
export const isPilotOperatorSession = (s: { walletAddress?: string | null; userId?: string | null } | null | undefined) =>
  !!s && !!s.userId && OPERATOR_PRIVY_IDS.includes(s.userId) && !!s.walletAddress && s.walletAddress !== AFFILIATE_PAYOUT_WALLET;
