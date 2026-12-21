import { PublicKey } from "@solana/web3.js";

const DLMM_PROGRAM_ID = "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo";
type Info = { owner: PublicKey; data: Uint8Array } | null;

/**
 * Keeps only the range positions whose on-chain account names this wallet as owner
 * (Meteora position layout: 8-byte tag, 32-byte pool, 32-byte owner). Anything unreadable is dropped.
 */
export function positionsOwnedBy(wallet: string, positions: readonly string[], infos: readonly Info[]): string[] {
  const owner = new PublicKey(wallet).toBytes();
  return positions.filter((_, i) => {
    const info = infos[i];
    if (!info || info.owner.toBase58() !== DLMM_PROGRAM_ID || info.data.length < 72) return false;
    for (let b = 0; b < 32; b++) if (info.data[40 + b] !== owner[b]) return false;
    return true;
  });
}
