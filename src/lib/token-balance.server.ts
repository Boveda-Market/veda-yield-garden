import { getAccount, TokenAccountNotFoundError, TokenInvalidAccountOwnerError } from "@solana/spl-token";
import type { Connection, PublicKey } from "@solana/web3.js";

/**
 * Spendable balance of a token account for a funds check. Only a confirmed missing account counts as zero;
 * a failed read is rethrown so the caller reports a temporary failure instead of claiming funds are short.
 */
export async function spendableBalance(connection: Connection, account: PublicKey): Promise<bigint> {
  try { return (await getAccount(connection, account)).amount; }
  catch (error) {
    if (error instanceof TokenAccountNotFoundError || error instanceof TokenInvalidAccountOwnerError) return 0n;
    throw error;
  }
}
