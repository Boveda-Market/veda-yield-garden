import { PublicKey } from "@solana/web3.js";
import { heliusConnection, MAX_TX_VERSION } from "./solana-read.server";
import { classifyActivity, ownerTokenDelta, type WalletActivity } from "./wallet-activity";
import { USDC_MINT } from "./solana-data";

type Tx = { meta: Meta; transaction?: { message?: { staticAccountKeys?: PublicKey[]; accountKeys?: PublicKey[] } } } | null;
type Meta = { logMessages?: string[] | null; preTokenBalances?: unknown[] | null; postTokenBalances?: unknown[] | null } | null;
export async function readWalletActivity(key: string, wallet: string): Promise<WalletActivity[]> {
  const connection = heliusConnection(key), owner = new PublicKey(wallet);
  // Incoming transfers (Coinbase, other apps) touch only the wallet's dollar account, never the wallet address itself,
  // so its history is read too and merged.
  const dollarAccounts = await connection.getTokenAccountsByOwner(owner, { mint: new PublicKey(USDC_MINT) }, "confirmed").then((r) => r.value.map((a) => a.pubkey)).catch(() => [] as PublicKey[]);
  const lists = await Promise.all([owner, ...dollarAccounts.slice(0, 3)].map((a) => connection.getSignaturesForAddress(a, { limit: 20 }, "confirmed").catch(() => [])));
  const seen = new Map<string, (typeof lists)[number][number]>();
  for (const l of lists) for (const r of l) if (!seen.has(r.signature)) seen.set(r.signature, r);
  const rows = [...seen.values()].sort((a, b) => b.slot - a.slot).slice(0, 20);
  // One request per signature (small batches) so a single slow or oversized reply cannot blank every label.
  const txs: Tx[] = [];
  for (let i = 0; i < rows.length; i += 5) {
    const part = await Promise.all(rows.slice(i, i + 5).map((r) => connection.getTransaction(r.signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION }).catch(() => null)));
    txs.push(...(part as Tx[]));
  }
  // Rebalances sent before the on-chain tag existed: the last Autopilot signature is kept server-side.
  let autoSig: string | null = null;
  const strategyPositions = new Set<string>();
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pairs } = await supabaseAdmin.from("strategy_pairs").select("btc_position, trump_position").eq("wallet", wallet).limit(20);
    for (const r of pairs ?? []) { strategyPositions.add(r.btc_position); strategyPositions.add(r.trump_position); }
    const { data } = await supabaseAdmin.from("autopilot_enrollments").select("last_signature").eq("wallet", wallet).maybeSingle();
    autoSig = (data as { last_signature?: string | null } | null)?.last_signature ?? null;
  } catch { /* labels still work from the on-chain tag */ }
  return rows.map((row, i) => {
    const meta = txs[i]?.meta ?? null;
    let kind = classifyActivity(meta?.logMessages ?? []);
    if (kind === "transfer" || kind === "other") {
      try { if (ownerTokenDelta((meta?.preTokenBalances ?? []) as never, (meta?.postTokenBalances ?? []) as never, wallet, USDC_MINT) > 0n) kind = "receive"; } catch { /* keep label */ }
    }
    const keys = txs[i]?.transaction?.message?.staticAccountKeys ?? txs[i]?.transaction?.message?.accountKeys ?? [];
    const strategy = kind.startsWith("vault_") && strategyPositions.size > 0 && keys.some((k) => strategyPositions.has(k.toBase58()));
    return { ...(strategy ? { strategy: true } : {}), signature: row.signature, at: row.blockTime ? row.blockTime * 1000 : null, failed: row.err !== null, status: row.confirmationStatus ?? "confirmed", kind: row.signature === autoSig && kind === "vault_rebalance" ? "autopilot_compound" : kind };
  });
}
