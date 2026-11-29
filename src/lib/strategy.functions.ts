import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { solanaAddressSchema, USDC_MINT, CHAIN_POOLS } from "@/lib/solana-data";
import type { StrategyCheck } from "@/lib/strategy-flow";

export const strategyCheckInput = z.object({ wallet: solanaAddressSchema, signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/), blockhash: solanaAddressSchema, lastValidBlockHeight: z.number().int().positive(), lamports: z.string().regex(/^\d+$/).optional(), id: z.enum(["reserve", "btc-center", "btc", "trump-center", "trump"]), amount: z.string().regex(/^\d+$/).refine((s) => BigInt(s) <= 5_000_000_000n), position: solanaAddressSchema.optional() }).strict();

/** Reads only the caller's own signed operation; browser records cannot manufacture a successful strategy. */
export const checkStrategyOperation = createServerFn({ method: "POST" }).middleware([requirePrivyAuth]).inputValidator((d: unknown) => strategyCheckInput.parse(d)).handler(async ({ data, context }): Promise<StrategyCheck> => {
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  await assertReadableWallet(context.privyUserId, data.wallet);
  const key = process.env["HELIUS_API_KEY"];
  if (!key) throw new Error("No se pudo verificar la operación.");
  const { heliusConnection, MAX_TX_VERSION } = await import("@/lib/solana-read.server");
  const conn = heliusConnection(key);
  try {
    const st = (await conn.getSignatureStatuses([data.signature], { searchTransactionHistory: true })).value[0];
    if (st?.err) return "failed";
    if (!st) {
      const [height, valid] = await Promise.all([conn.getBlockHeight("confirmed"), conn.isBlockhashValid(data.blockhash, { commitment: "confirmed" })]);
      return height > data.lastValidBlockHeight && !valid.value ? "expired" : "pending";
    }
    if (st.confirmationStatus !== "confirmed" && st.confirmationStatus !== "finalized") return "pending";
    const tx = await conn.getTransaction(data.signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION });
    if (!tx) return "pending";
    if (tx.meta?.err) return "failed";
    if (!tx.meta || tx.transaction.message.recentBlockhash !== data.blockhash) return "pending";
    const message = tx.transaction.message;
    const keys = message.getAccountKeys(tx.meta.loadedAddresses ? { accountKeysFromLookups: tx.meta.loadedAddresses } : undefined);
    const all = Array.from({ length: keys.length }, (_, i) => keys.get(i)?.toBase58() ?? "");
    const owner = all.indexOf(data.wallet);
    if (owner < 0 || !message.isAccountSigner(owner)) return "pending";
    const sum = (rows: typeof tx.meta.preTokenBalances) => (rows ?? []).filter((r) => r.owner === data.wallet && r.mint === USDC_MINT && r.uiTokenAmount.decimals === 6).reduce((n, r) => n + BigInt(r.uiTokenAmount.amount), 0n);
    const spent = sum(tx.meta.preTokenBalances) - sum(tx.meta.postTokenBalances);
    const budget = BigInt(data.amount);
    // A successful but mismatched receipt is NOT a failed transaction: never allow an automatic repeat.
    if (!data.id.endsWith("-center") && (spent <= 0n || spent > budget)) return "pending";
    if (data.id === "reserve") {
      const { FEE_WALLET } = await import("@/lib/fees");
      const credited = (rows: typeof tx.meta.preTokenBalances) => (rows ?? []).filter((r) => r.owner === FEE_WALLET && r.mint === USDC_MINT && r.uiTokenAmount.decimals === 6).reduce((n, r) => n + BigInt(r.uiTokenAmount.amount), 0n);
      const treasury = all.indexOf(FEE_WALLET);
      if (treasury !== 0 || !message.isAccountSigner(treasury) || spent !== budget || data.lamports == null || credited(tx.meta.postTokenBalances) - credited(tx.meta.preTokenBalances) !== budget) return "pending";
      const gained = BigInt(tx.meta.postBalances[owner] ?? 0) - BigInt(tx.meta.preBalances[owner] ?? 0);
      const paid = BigInt(tx.meta.preBalances[treasury] ?? 0) - BigInt(tx.meta.postBalances[treasury] ?? 0);
      if (gained !== BigInt(data.lamports) || paid !== gained + BigInt(tx.meta.fee)) return "pending";
    } else {
      const pool = CHAIN_POOLS.find((p) => p.id === data.id.replace("-center", ""));
      if (!pool || !data.position || !all.includes(pool.pool) || !all.includes(data.position) || !all.includes("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo")) return "pending";
      const parsed = await conn.getParsedTransaction(data.signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION });
      if (!parsed) return "pending";
      const { decodeMeteoraRecords, hasDlmmRebalance } = await import("@/lib/meteora-history.server");
      const matched = data.id.endsWith("-center") ? hasDlmmRebalance(parsed, data.wallet, pool.pool, data.position, data.signature) : decodeMeteoraRecords(parsed, data.wallet, data.signature).some((r) => r.kind === "deposit" && r.pool === pool.pool && r.position === data.position && (BigInt(r.usdcRaw) > 0n || BigInt(r.tokenRaw) > 0n));
      if (!matched) return "pending";
      const { readDlmmPositions } = await import("@/lib/dlmm.server");
      const { PublicKey } = await import("@solana/web3.js");
      if (!(await readDlmmPositions(conn, new PublicKey(data.wallet))).some((p) => p.vaultId === pool.id && p.address === data.position)) return "pending";
    }
    return "confirmed";
  } catch { throw new Error("No se pudo verificar la operación. No repitas el depósito mientras comprobamos su estado."); }
});

/** Looks for the caller's own vault deposit that landed after the strategy started, so a slow confirmation is recognised instead of repeated. */
export const findStrategyDeposit = createServerFn({ method: "POST" }).middleware([requirePrivyAuth]).inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema, id: z.enum(["btc", "trump"]), amount: z.string().regex(/^\d+$/).refine((s) => BigInt(s) > 0n && BigInt(s) <= 5_000_000_000n), since: z.number().int().positive() }).strict().parse(d)).handler(async ({ data, context }) => {
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  await assertReadableWallet(context.privyUserId, data.wallet);
  const key = process.env["HELIUS_API_KEY"];
  if (!key) throw new Error("No se pudo verificar la operación.");
  const pool = CHAIN_POOLS.find((p) => p.id === data.id);
  if (!pool) return null;
  const { heliusConnection, MAX_TX_VERSION } = await import("@/lib/solana-read.server");
  const { PublicKey } = await import("@solana/web3.js");
  const conn = heliusConnection(key);
  const sinceSec = Math.floor(data.since / 1000) - 60;
  const sigs = (await conn.getSignaturesForAddress(new PublicKey(data.wallet), { limit: 15 }, "confirmed")).filter((s) => !s.err && (s.blockTime ?? 0) >= sinceSec);
  const { decodeMeteoraRecords } = await import("@/lib/meteora-history.server");
  const budget = BigInt(data.amount);
  for (const s of sigs) {
    const tx = await conn.getParsedTransaction(s.signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION });
    if (!tx?.meta || tx.meta.err) continue;
    const rec = decodeMeteoraRecords(tx, data.wallet, s.signature).find((r) => r.kind === "deposit" && r.pool === pool.pool);
    if (!rec?.position) continue;
    const sum = (rows: typeof tx.meta.preTokenBalances) => (rows ?? []).filter((r) => r.owner === data.wallet && r.mint === USDC_MINT && r.uiTokenAmount.decimals === 6).reduce((n, r) => n + BigInt(r.uiTokenAmount.amount), 0n);
    const spent = sum(tx.meta.preTokenBalances) - sum(tx.meta.postTokenBalances);
    // Same leg: spent at most its budget and at least 90% of it (swap slippage), never an unrelated small deposit.
    if (spent <= 0n || spent > budget || spent * 10n < budget * 9n) continue;
    return { signature: s.signature, blockhash: tx.transaction.message.recentBlockhash, position: rec.position };
  }
  return null;
});

/** Actual permission AND operator service state, not an optimistic decorative indicator. */
export const strategyAutopilotStatus = createServerFn({ method: "POST" }).middleware([requirePrivyAuth]).inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(d)).handler(async ({ data, context }) => {
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  await assertReadableWallet(context.privyUserId, data.wallet);
  const secret = process.env["PRIVY_APP_SECRET"];
  if (!secret || !process.env["PRIVY_AUTOPILOT_KEY_SEED"]) return { verified: true, enabled: false, serviceOn: false, available: false };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [enrollment, policy] = await Promise.all([
    supabaseAdmin.from("autopilot_enrollments").select("enabled, wallet_id").eq("wallet", data.wallet).eq("privy_user_id", context.privyUserId).maybeSingle(),
    supabaseAdmin.from("system_service_status").select("operator_alerted").eq("service", "autopilot_global_off").maybeSingle(),
  ]);
  if (enrollment.error || policy.error) throw new Error("No se pudo comprobar el piloto automático.");
  const { embeddedWalletId, hasAutopilotSigner } = await import("@/lib/autopilot.server");
  const walletId = await embeddedWalletId(context.privyUserId, data.wallet, secret);
  if (!walletId) return { verified: true, enabled: false, serviceOn: !policy.data?.operator_alerted, available: false };
  const enabled = Boolean(enrollment.data?.enabled && enrollment.data.wallet_id === walletId && await hasAutopilotSigner(walletId, secret));
  return { verified: true, enabled, serviceOn: !policy.data?.operator_alerted, available: true };
});

/** Strategy pairs only group the caller's own positions in the UI; they never authorize money. The UI shows a pair only when both positions are live in the wallet. */
export const getStrategyPairs = createServerFn({ method: "POST" }).middleware([requirePrivyAuth]).inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(d)).handler(async ({ data, context }) => {
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  await assertReadableWallet(context.privyUserId, data.wallet);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: rows, error } = await supabaseAdmin.from("strategy_pairs").select("btc_position, trump_position").eq("wallet", data.wallet).limit(20);
  if (error) throw new Error("No se pudieron leer tus estrategias.");
  return (rows ?? []).map((r) => ({ btc: r.btc_position, trump: r.trump_position }));
});

export const recordStrategyPair = createServerFn({ method: "POST" }).middleware([requirePrivyAuth]).inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema, btc: solanaAddressSchema, trump: solanaAddressSchema }).strict().refine((r) => r.btc !== r.trump).parse(d)).handler(async ({ data, context }) => {
  const { assertReadableWallet } = await import("@/lib/trade-guard.server");
  await assertReadableWallet(context.privyUserId, data.wallet);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("strategy_pairs").upsert({ wallet: data.wallet, privy_user_id: context.privyUserId, btc_position: data.btc, trump_position: data.trump }, { onConflict: "wallet,btc_position", ignoreDuplicates: true });
  if (error) throw new Error("No se pudo guardar la estrategia.");
  return { ok: true };
});
