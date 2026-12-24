import { PublicKey } from "@solana/web3.js";
import { heliusConnection } from "@/lib/helius.server";

/** Two program reads replace one private RPC request per displayed coin. No shared promises. */
export async function readWalletTokenBalances(key: string, owner: string, mints: readonly string[]) {
  const connection = heliusConnection(key);
  const amounts: Record<string, bigint> = Object.fromEntries(mints.map((mint) => [mint, 0n]));
  const wallet = new PublicKey(owner);
  for (const program of ["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"]) {
    const result = await connection.getParsedTokenAccountsByOwner(wallet, { programId: new PublicKey(program) }, "confirmed");
    for (const row of result.value) {
      const info = (row.account.data as { parsed?: { info?: { mint?: string; owner?: string; tokenAmount?: { amount?: string } } } }).parsed?.info;
      if (!info?.mint || !Object.hasOwn(amounts, info.mint)) continue;
      if (info.owner !== owner || !/^\d+$/.test(info.tokenAmount?.amount ?? "")) throw new Error("Invalid token account");
      amounts[info.mint] = (amounts[info.mint] ?? 0n) + BigInt(info.tokenAmount!.amount!);
    }
  }
  return Object.fromEntries(Object.entries(amounts).map(([mint, amount]) => [mint, amount.toString()]));
}