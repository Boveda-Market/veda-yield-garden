import { Keypair, PublicKey, SystemProgram, TransactionInstruction, TransactionMessage, VersionedTransaction, type Connection, type VersionedTransactionResponse } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID, createAssociatedTokenAccountIdempotentInstruction, createCloseAccountInstruction, createTransferCheckedInstruction, getAccount, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Tables } from "@/integrations/supabase/types";
import { FEE_WALLET } from "@/lib/fees";
import { TREASURY_SOL_LOW } from "@/lib/treasury-reserve";
import { treasuryCanRefill } from "@/lib/gas-refill";
import { heliusConnection } from "@/lib/helius.server";
import { assertReadableWallet, assertTradingWallet } from "@/lib/trade-guard.server";
import { smallTxBudgetIxs } from "@/lib/compute-budget";
import { USDC_MINT } from "@/lib/solana-data";
import { canSendGiftVault } from "@/lib/gift-vaults";
import { OPERATOR_PRIVY_IDS } from "@/lib/operators";
import { canCancelGift, staleGiftCancellation, GIFT_TREASURY_FEE_ALLOWANCE_LAMPORTS, giftTreasuryFeeWithinAllowance, giftCancellationDeltasMatch, giftClaimDeltasMatch, publicGiftState, type PublicVaultGift, giftFundingDeltasMatch, giftQuoteBreakdown, giftReserveLamports, parseGiftAmount, shouldReleaseGiftFunding, createVaultGiftInput, type VaultGiftDto, type VaultGiftQuote, type VaultGiftReceipt, type VaultGiftStatus } from "@/lib/vault-gifts";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const MAX_TX_VERSION = 1 as unknown as 0;
const USDC = new PublicKey(USDC_MINT);
const TREASURY = new PublicKey(FEE_WALLET);
const TREASURY_USDC = getAssociatedTokenAddressSync(USDC, TREASURY);

type GiftRow = Tables<"vault_gifts">;
type CreateGift = ReturnType<typeof createVaultGiftInput.parse>;
type ReceiptState = { state: "pending" | "expired" | "failed" } | { state: "confirmed"; tx: VersionedTransactionResponse };
type TokenBalanceRow = { owner?: string | null; mint: string; uiTokenAmount: { amount: string; decimals: number } };

function config() {
  const apiKey = process.env["HELIUS_API_KEY"], secret = process.env["AFFILIATE_PAYOUT_SECRET_KEY"];
  if (!apiKey || !secret) throw new Error("gift configuration");
  return { apiKey, secret, conn: heliusConnection(apiKey) };
}

function dto(row: GiftRow): VaultGiftDto {
  return {
    id: row.id,
    vaultId: row.vault_id,
    amountMicro: row.amount_micro,
    reserveLamports: row.reserve_lamports,
    reserveChargeMicro: row.reserve_charge_micro,
    totalMicro: (BigInt(row.amount_micro) + BigInt(row.reserve_charge_micro)).toString(),
    custodyWallet: row.custody_wallet,
    status: row.status as VaultGiftStatus,
    message: row.message,
    recipientEmail: row.recipient_email,
    fundingSignature: row.funding_signature,
    cancelSignature: row.cancel_signature,
    createdAt: row.created_at,
    fundedAt: row.funded_at,
    cancelledAt: row.cancelled_at,
  };
}

async function ownedGift(privyUserId: string, id: string): Promise<GiftRow> {
  const { data, error } = await supabaseAdmin.from("vault_gifts").select("*").eq("id", id).eq("sender_privy_id", privyUserId).maybeSingle();
  if (error || !data) throw new Error("gift not found");
  return data;
}

async function claimHash(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Per-gift custodial signer: isolated funds, derived server-side, with no private key stored in Cloud. */
async function giftSigner(secret: string, id: string): Promise<Keypair> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`boveda-vault-gift-v1:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const seed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id));
  return Keypair.fromSeed(new Uint8Array(seed));
}

async function treasurySigner(secret: string): Promise<Keypair> {
  const bs58 = (await import("bs58")).default;
  const value = secret.trim();
  const bytes = value.startsWith("[") ? Uint8Array.from(JSON.parse(value) as number[]) : bs58.decode(value);
  const signer = Keypair.fromSecretKey(bytes);
  if (!signer.publicKey.equals(TREASURY)) throw new Error("treasury key mismatch");
  return signer;
}

async function assertCustody(secret: string, row: GiftRow): Promise<Keypair> {
  const signer = await giftSigner(secret, row.id);
  if (signer.publicKey.toBase58() !== row.custody_wallet) throw new Error("custody mismatch");
  return signer;
}

async function reserveQuote(apiKey: string, vaultId: string, amountText: string): Promise<VaultGiftQuote> {
  const amountMicro = parseGiftAmount(amountText);
  const reserveLamports = giftReserveLamports(vaultId);
  const conn = heliusConnection(apiKey);
  const rentLamports = BigInt(await conn.getMinimumBalanceForRentExemption(AccountLayout.span, "confirmed"));
  const nativeCost = reserveLamports + rentLamports;
  const response = await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOL_MINT}&outputMint=${USDC_MINT}&amount=${nativeCost}&slippageBps=50&restrictIntermediateTokens=true`, { signal: AbortSignal.timeout(20_000), redirect: "manual" });
  if (!response.ok) throw new Error("reserve quote");
  const quote = await response.json() as { inputMint?: string; outputMint?: string; inAmount?: string; outAmount?: string };
  if (quote.inputMint !== SOL_MINT || quote.outputMint !== USDC_MINT || quote.inAmount !== nativeCost.toString() || !quote.outAmount || !/^\d+$/.test(quote.outAmount)) throw new Error("reserve quote mismatch");
  const breakdown = giftQuoteBreakdown(amountMicro, BigInt(quote.outAmount));
  return {
    vaultId,
    amountMicro: amountMicro.toString(),
    reserveLamports: reserveLamports.toString(),
    rentLamports: rentLamports.toString(),
    reserveMarketMicro: breakdown.reserveMarketMicro.toString(),
    reserveChargeMicro: breakdown.reserveChargeMicro.toString(),
    activationFeeMicro: breakdown.activationFeeMicro.toString(),
    totalMicro: breakdown.totalMicro.toString(),
  };
}

/** Pilot vaults are sent only from an operator account, whatever the browser offered. */
function assertGiftSender(privyUserId: string, vaultId: string) {
  if (!canSendGiftVault(vaultId, OPERATOR_PRIVY_IDS.includes(privyUserId))) throw new Error("gift vault unavailable");
}

export async function quoteGift(privyUserId: string, vaultId: string, amount: string): Promise<VaultGiftQuote> {
  assertGiftSender(privyUserId, vaultId);
  const apiKey = process.env["HELIUS_API_KEY"];
  if (!apiKey) throw new Error("gift configuration");
  return reserveQuote(apiKey, vaultId, amount);
}

export async function createGift(privyUserId: string, input: CreateGift): Promise<VaultGiftDto> {
  assertGiftSender(privyUserId, input.vault);
  await assertTradingWallet(privyUserId, input.wallet);
  const { apiKey, secret } = config();
  const { data: open, error: countError } = await supabaseAdmin.from("vault_gifts").select("status, updated_at").eq("sender_privy_id", privyUserId).in("status", ["awaiting_funding", "funding", "pending", "claiming", "cancelling", "review"]).limit(200);
  // Abandoned unfunded drafts hold no money, so they must not block new gifts.
  if (countError || (open ?? []).filter((row) => !abandonedDraft(row)).length >= 25) throw new Error("too many active gifts");
  const [quote, custody, hash] = await Promise.all([
    reserveQuote(apiKey, input.vault, input.amount),
    giftSigner(secret, input.id),
    claimHash(input.claimToken),
  ]);
  const now = new Date().toISOString();
  const { data, error } = await supabaseAdmin.from("vault_gifts").insert({
    id: input.id,
    sender_privy_id: privyUserId,
    sender_wallet: input.wallet,
    vault_id: input.vault,
    amount_micro: quote.amountMicro,
    reserve_lamports: quote.reserveLamports,
    rent_lamports: quote.rentLamports,
    reserve_market_micro: quote.reserveMarketMicro,
    reserve_charge_micro: quote.reserveChargeMicro,
    custody_wallet: custody.publicKey.toBase58(),
    claim_hash: hash,
    recipient_email: input.recipientEmail ?? null,
    message: input.message,
    status: "awaiting_funding",
    created_at: now,
    updated_at: now,
  }).select("*").single();
  if (error) throw new Error("gift insert");
  return dto(data);
}

export async function listGifts(privyUserId: string): Promise<VaultGiftDto[]> {
  const { data, error } = await supabaseAdmin.from("vault_gifts").select("*").eq("sender_privy_id", privyUserId).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("gift list");
  // Stuck attempts (signature never landed and its blockhash expired) go back to pending here, so the sender sees the cancel button again instead of a frozen «Cancelando…».
  const rows = await Promise.all((data ?? []).map(async (row) => {
    if (row.status !== "cancelling" && row.status !== "claiming") return row;
    try { return await releaseStaleCancellation(await releaseStaleClaim(row)); } catch (e) {
      console.error("[gift-list] reconcile failed:", e instanceof Error ? e.message : e);
      return row;
    }
  }));
  // An unfunded draft never moved money and offers no action; once abandoned it is hidden so «Mis Regalos» only shows gifts the sender can act on.
  return rows.filter((row) => !abandonedDraft(row)).map(dto);
}

const abandonedDraft = (row: Pick<GiftRow, "status" | "updated_at">) => row.status === "awaiting_funding" && Date.now() - Date.parse(row.updated_at) >= 30 * 60_000;

function readTokenAccount(encoded: { data: string[] } | null, expectedOwner: PublicKey): bigint {
  const data = encoded?.data[0];
  if (!data) throw new Error("missing simulated token account");
  const account = AccountLayout.decode(Buffer.from(data, "base64"));
  if (!account.owner.equals(expectedOwner) || !account.mint.equals(USDC)) throw new Error("simulated token mismatch");
  return account.amount;
}

async function receiptState(conn: Connection, signature: string, blockhash: string, lastValidBlockHeight: number): Promise<ReceiptState> {
  const status = (await conn.getSignatureStatuses([signature], { searchTransactionHistory: true })).value[0];
  if (status?.err) return { state: "failed" };
  if (!status) {
    const [height, valid] = await Promise.all([conn.getBlockHeight("confirmed"), conn.isBlockhashValid(blockhash, { commitment: "confirmed" })]);
    return height > lastValidBlockHeight && !valid.value ? { state: "expired" } : { state: "pending" };
  }
  if (status.confirmationStatus !== "confirmed" && status.confirmationStatus !== "finalized") return { state: "pending" };
  const tx = await conn.getTransaction(signature, { commitment: "confirmed", maxSupportedTransactionVersion: MAX_TX_VERSION });
  return tx ? { state: "confirmed", tx } : { state: "pending" };
}

function tokenDelta(tx: VersionedTransactionResponse, owner: string): bigint {
  const sum = (rows: readonly TokenBalanceRow[] | undefined) => (rows ?? []).filter((row) => row.owner === owner && row.mint === USDC_MINT && row.uiTokenAmount.decimals === 6).reduce((total, row) => total + BigInt(row.uiTokenAmount.amount), 0n);
  return sum(tx.meta?.postTokenBalances as TokenBalanceRow[] | undefined) - sum(tx.meta?.preTokenBalances as TokenBalanceRow[] | undefined);
}

function receiptAccounts(tx: VersionedTransactionResponse): string[] {
  const keys = tx.transaction.message.getAccountKeys(tx.meta?.loadedAddresses ? { accountKeysFromLookups: tx.meta.loadedAddresses } : undefined);
  return Array.from({ length: keys.length }, (_, index) => keys.get(index)?.toBase58() ?? "");
}

function nativeDelta(tx: VersionedTransactionResponse, accounts: string[], wallet: string): bigint | null {
  const index = accounts.indexOf(wallet);
  if (index < 0 || !tx.meta) return null;
  return BigInt(tx.meta.postBalances[index] ?? 0) - BigInt(tx.meta.preBalances[index] ?? 0);
}

function commonReceipt(tx: VersionedTransactionResponse, blockhash: string, custody: string): { accounts: string[] } | null {
  if (!tx.meta || tx.meta.err || tx.transaction.message.recentBlockhash !== blockhash) return null;
  const accounts = receiptAccounts(tx);
  if (accounts[0] !== FEE_WALLET || !tx.transaction.message.isAccountSigner(0) || !accounts.includes(custody)) return null;
  return { accounts };
}

/** The treasury is fee payer, so its first signature is the final transaction id even before the sender co-signs. */
async function transactionSignature(tx: VersionedTransaction): Promise<string> {
  const signature = tx.signatures[0];
  if (!signature || signature.every((byte) => byte === 0)) throw new Error("missing treasury signature");
  return (await import("bs58")).default.encode(signature);
}

async function markReview(row: GiftRow, signatureField: "funding_signature" | "cancel_signature" | "claim_signature", signature: string): Promise<void> {
  const signatureUpdate = signatureField === "funding_signature" ? { funding_signature: signature } : signatureField === "cancel_signature" ? { cancel_signature: signature } : { claim_signature: signature };
  await supabaseAdmin.from("vault_gifts").update({ ...signatureUpdate, status: "review", updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", row.sender_privy_id).eq("status", row.status);
  try {
    const { treasuryAlert } = await import("@/lib/telegram.server");
    await treasuryAlert(`⚠️ <b>Regalo requiere revisión</b>\nID: <code>${row.id}</code>\nEl recibo confirmado no coincide con lo autorizado. Las acciones automáticas quedaron detenidas.`);
  } catch { /* best-effort */ }
}

/** Server-driven cleanup: unbroadcast attempts stop reserving treasury capacity after their lifetime expires. */
export async function reconcileGiftFunding(apiKey: string): Promise<void> {
  const { data: rows, error } = await supabaseAdmin.from("vault_gifts").select("id, sender_privy_id, status, funding_signature, funding_blockhash, funding_last_valid_block_height, updated_at").eq("status", "funding").order("updated_at", { ascending: true }).limit(25);
  if (error) throw new Error("funding reconciliation read");
  const pending = rows ?? [];
  if (pending.length === 0) return;
  const conn = heliusConnection(apiKey), now = Date.now();
  const signed = pending.filter((row) => row.funding_signature && row.funding_blockhash && row.funding_last_valid_block_height !== null);
  const currentHeight = signed.length ? await conn.getBlockHeight("confirmed") : 0;
  const statuses = signed.length ? (await conn.getSignatureStatuses(signed.map((row) => row.funding_signature!), { searchTransactionHistory: true })).value : [];
  const statusBySignature = new Map(signed.map((row, index) => [row.funding_signature!, statuses[index] ?? null]));
  for (const row of pending) {
    const signature = row.funding_signature;
    if (signature && (!row.funding_blockhash || row.funding_last_valid_block_height === null)) continue;
    const status = signature ? statusBySignature.get(signature) : null;
    const lastValid = row.funding_last_valid_block_height ?? 0;
    const blockhashValid = !signature || !row.funding_blockhash || currentHeight <= lastValid
      ? true
      : status ? false : (await conn.isBlockhashValid(row.funding_blockhash, { commitment: "confirmed" })).value;
    const release = shouldReleaseGiftFunding({
      hasSignature: !!signature,
      updatedAt: row.updated_at,
      transactionFound: !!status,
      transactionFailed: !!status?.err,
      blockhashValid,
      currentHeight,
      lastValidBlockHeight: lastValid,
      now,
    });
    if (!release) continue;
    let update = supabaseAdmin.from("vault_gifts").update({ status: "awaiting_funding", funding_blockhash: null, funding_last_valid_block_height: null, funding_signature: null, updated_at: new Date(now).toISOString() }).eq("id", row.id).eq("sender_privy_id", row.sender_privy_id).eq("status", "funding").eq("updated_at", row.updated_at);
    update = signature ? update.eq("funding_signature", signature) : update.is("funding_signature", null);
    const { error: releaseError } = await update;
    if (releaseError) throw new Error("funding reconciliation release");
  }
}

export async function prepareGiftFunding(privyUserId: string, id: string) {
  const row = await ownedGift(privyUserId, id);
  if (row.status !== "awaiting_funding") throw new Error("gift is not awaiting funding");
  const { data: locked, error: lockError } = await supabaseAdmin.from("vault_gifts").update({ status: "funding", funding_blockhash: null, funding_last_valid_block_height: null, funding_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "awaiting_funding").select("*").maybeSingle();
  if (lockError || !locked) throw new Error("funding preparation lock");
  try {
    await assertTradingWallet(privyUserId, row.sender_wallet);
    const { secret, conn } = config();
    const treasury = await treasurySigner(secret), custody = await assertCustody(secret, row);
    const sender = new PublicKey(row.sender_wallet), source = getAssociatedTokenAddressSync(USDC, sender), custodyAta = getAssociatedTokenAddressSync(USDC, custody.publicKey);
    const amount = BigInt(row.amount_micro), charge = BigInt(row.reserve_charge_micro), total = amount + charge, reserve = BigInt(row.reserve_lamports), rent = BigInt(row.rent_lamports);
    const [sourceAccount, treasuryAccount, custodyInfo, custodyAtaInfo, treasuryLamports, lifetime] = await Promise.all([
      getAccount(conn, source, "confirmed"), getAccount(conn, TREASURY_USDC, "confirmed"),
      conn.getAccountInfo(custody.publicKey, "confirmed"), conn.getAccountInfo(custodyAta, "confirmed"),
      conn.getBalance(TREASURY, "confirmed"), conn.getLatestBlockhash("confirmed"),
    ]);
    if (custodyInfo || custodyAtaInfo) throw new Error("existing custody funding requires receipt recovery");
    if (!sourceAccount.owner.equals(sender) || !sourceAccount.mint.equals(USDC) || sourceAccount.isFrozen || sourceAccount.amount < total) throw new Error("insufficient gift funds");
    if (!treasuryAccount.owner.equals(TREASURY) || !treasuryAccount.mint.equals(USDC) || treasuryAccount.isFrozen) throw new Error("treasury token mismatch");
    if (!treasuryCanRefill(BigInt(treasuryLamports), reserve + rent, TREASURY_SOL_LOW)) throw new Error("treasury reserve too low");
    const message = new TransactionMessage({ payerKey: treasury.publicKey, recentBlockhash: lifetime.blockhash, instructions: [
      ...smallTxBudgetIxs(80_000),
      createAssociatedTokenAccountIdempotentInstruction(treasury.publicKey, custodyAta, custody.publicKey, USDC),
      createTransferCheckedInstruction(source, USDC, custodyAta, sender, amount, 6),
      createTransferCheckedInstruction(source, USDC, TREASURY_USDC, sender, charge, 6),
      SystemProgram.transfer({ fromPubkey: treasury.publicKey, toPubkey: custody.publicKey, lamports: reserve }),
    ] }).compileToV0Message();
    const tx = new VersionedTransaction(message);
    tx.sign([treasury]);
    const signature = await transactionSignature(tx);
    const simulation = await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: [source.toBase58(), custodyAta.toBase58(), TREASURY_USDC.toBase58(), custody.publicKey.toBase58(), TREASURY.toBase58()] } });
    if (simulation.value.err) throw new Error("funding simulation failed");
    const [afterSource, afterCustodyAta, afterTreasuryAta, afterCustody, afterTreasury] = simulation.value.accounts ?? [];
    if (!afterSource || !afterCustodyAta || !afterTreasuryAta || !afterCustody || !afterTreasury) throw new Error("funding readback missing");
    if (readTokenAccount(afterSource, sender) !== sourceAccount.amount - total || readTokenAccount(afterCustodyAta, custody.publicKey) !== amount || readTokenAccount(afterTreasuryAta, TREASURY) !== treasuryAccount.amount + charge) throw new Error("funding token delta mismatch");
    if (BigInt(afterCustody.lamports) !== reserve || BigInt(afterTreasury.lamports) >= BigInt(treasuryLamports)) throw new Error("funding native delta mismatch");
    const bytes = tx.serialize();
    if (bytes.length > 1232) throw new Error("funding transaction too large");
    const { data: saved, error } = await supabaseAdmin.from("vault_gifts").update({ funding_blockhash: lifetime.blockhash, funding_last_valid_block_height: lifetime.lastValidBlockHeight, funding_signature: signature, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "funding").is("funding_signature", null).select("*").maybeSingle();
    if (error || !saved) throw new Error("funding preparation save");
    return { gift: dto(saved), transaction: Array.from(bytes), signature, blockhash: lifetime.blockhash, lastValidBlockHeight: lifetime.lastValidBlockHeight };
  } catch (error) {
    await supabaseAdmin.from("vault_gifts").update({ status: "awaiting_funding", funding_blockhash: null, funding_last_valid_block_height: null, funding_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "funding").is("funding_signature", null);
    throw error;
  }
}

export async function confirmGiftFunding(privyUserId: string, id: string, signature: string): Promise<VaultGiftReceipt> {
  const row = await ownedGift(privyUserId, id);
  await assertReadableWallet(privyUserId, row.sender_wallet);
  if (row.status === "pending" && row.funding_signature === signature) return { state: "confirmed", gift: dto(row) };
  if (row.status !== "funding" || !row.funding_blockhash || row.funding_last_valid_block_height === null || row.funding_signature !== signature) throw new Error("gift is not awaiting funding confirmation");
  const { conn } = config();
  const receipt = await receiptState(conn, signature, row.funding_blockhash, row.funding_last_valid_block_height);
  if (receipt.state !== "confirmed") {
    if (receipt.state === "expired" || receipt.state === "failed") {
      const { error } = await supabaseAdmin.from("vault_gifts").update({ status: "awaiting_funding", funding_blockhash: null, funding_last_valid_block_height: null, funding_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "funding").eq("funding_signature", signature);
      if (error) throw new Error("funding retry reset");
    }
    return receipt;
  }
  const common = commonReceipt(receipt.tx, row.funding_blockhash, row.custody_wallet);
  const senderIndex = common?.accounts.indexOf(row.sender_wallet) ?? -1;
  const amount = BigInt(row.amount_micro), charge = BigInt(row.reserve_charge_micro), reserve = BigInt(row.reserve_lamports);
  const valid = common && senderIndex >= 0 && receipt.tx.transaction.message.isAccountSigner(senderIndex) && giftFundingDeltasMatch(amount, charge, reserve, {
    senderMicro: tokenDelta(receipt.tx, row.sender_wallet),
    custodyMicro: tokenDelta(receipt.tx, row.custody_wallet),
    treasuryMicro: tokenDelta(receipt.tx, FEE_WALLET),
    custodyLamports: nativeDelta(receipt.tx, common.accounts, row.custody_wallet),
  });
  if (!valid) {
    await markReview(row, "funding_signature", signature);
    return { state: "review" };
  }
  const now = new Date().toISOString();
  const { data, error } = await supabaseAdmin.from("vault_gifts").update({ status: "pending", funded_at: now, updated_at: now }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "funding").eq("funding_signature", signature).select("*").maybeSingle();
  if (error || !data) throw new Error("funding confirmation save");
  return { state: "confirmed", gift: dto(data) };
}

/** A cancellation that was prepared but never landed (wallet closed, signing failed) goes back to pending once its blockhash expires, so the sender can retry. */
async function releaseStaleCancellation(row: GiftRow): Promise<GiftRow> {
  if (row.status !== "cancelling") return row;
  const attempt = row.cancel_signature && row.cancel_blockhash && row.cancel_last_valid_block_height !== null
    ? (await receiptState(config().conn, row.cancel_signature, row.cancel_blockhash, row.cancel_last_valid_block_height)).state
    : null;
  if (!staleGiftCancellation(attempt, Date.now() - Date.parse(row.updated_at))) return row;
  let update = supabaseAdmin.from("vault_gifts").update({ status: "pending", cancel_blockhash: null, cancel_last_valid_block_height: null, cancel_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("status", "cancelling");
  update = row.cancel_signature ? update.eq("cancel_signature", row.cancel_signature) : update.is("cancel_signature", null);
  const { data, error } = await update.select("*").maybeSingle();
  if (error) throw new Error("cancellation release");
  return data ?? row;
}

export async function prepareGiftCancellation(privyUserId: string, id: string) {
  const row = await releaseStaleCancellation(await releaseStaleClaim(await ownedGift(privyUserId, id)));
  if (row.status === "cancelling") throw new Error("cancellation in progress");
  if (!canCancelGift(row.status as VaultGiftStatus)) throw new Error("gift cannot be cancelled");
  const { data: locked, error: lockError } = await supabaseAdmin.from("vault_gifts").update({ status: "cancelling", cancel_blockhash: null, cancel_last_valid_block_height: null, cancel_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "pending").select("*").maybeSingle();
  if (lockError || !locked) throw new Error("cancellation preparation lock");
  try {
    await assertTradingWallet(privyUserId, row.sender_wallet);
    const { secret, conn } = config();
    const treasury = await treasurySigner(secret), custody = await assertCustody(secret, row);
    const sender = new PublicKey(row.sender_wallet), senderAta = getAssociatedTokenAddressSync(USDC, sender), custodyAta = getAssociatedTokenAddressSync(USDC, custody.publicKey);
    const amount = BigInt(row.amount_micro), charge = BigInt(row.reserve_charge_micro), reserve = BigInt(row.reserve_lamports), rent = BigInt(row.rent_lamports);
    const [custodyAccount, treasuryAccount, senderInfo, custodyLamports, treasuryLamports, lifetime] = await Promise.all([
      getAccount(conn, custodyAta, "confirmed"), getAccount(conn, TREASURY_USDC, "confirmed"),
      conn.getAccountInfo(senderAta, "confirmed"), conn.getBalance(custody.publicKey, "confirmed"), conn.getBalance(TREASURY, "confirmed"), conn.getLatestBlockhash("confirmed"),
    ]);
    const senderBefore = senderInfo ? await getAccount(conn, senderAta, "confirmed") : null;
    if (!custodyAccount.owner.equals(custody.publicKey) || !custodyAccount.mint.equals(USDC) || custodyAccount.isFrozen || custodyAccount.amount !== amount || BigInt(custodyLamports) !== reserve) throw new Error("custody balance mismatch");
    if (!treasuryAccount.owner.equals(TREASURY) || !treasuryAccount.mint.equals(USDC) || treasuryAccount.isFrozen || treasuryAccount.amount < charge) throw new Error("treasury refund unavailable");
    if (senderBefore && (!senderBefore.owner.equals(sender) || !senderBefore.mint.equals(USDC) || senderBefore.isFrozen)) throw new Error("sender token mismatch");
    const message = new TransactionMessage({ payerKey: treasury.publicKey, recentBlockhash: lifetime.blockhash, instructions: [
      ...smallTxBudgetIxs(100_000),
      // The sender's wallet must co-sign: it is the person authorizing the refund, and a wallet that is not a required signer cannot sign at all.
      new TransactionInstruction({ programId: MEMO_PROGRAM, keys: [{ pubkey: sender, isSigner: true, isWritable: false }], data: Buffer.from("Bóveda Market: regalo cancelado") }),
      createAssociatedTokenAccountIdempotentInstruction(treasury.publicKey, senderAta, sender, USDC),
      createTransferCheckedInstruction(custodyAta, USDC, senderAta, custody.publicKey, amount, 6),
      createTransferCheckedInstruction(TREASURY_USDC, USDC, senderAta, treasury.publicKey, charge, 6),
      SystemProgram.transfer({ fromPubkey: custody.publicKey, toPubkey: treasury.publicKey, lamports: reserve }),
      createCloseAccountInstruction(custodyAta, treasury.publicKey, custody.publicKey),
    ] }).compileToV0Message();
    const tx = new VersionedTransaction(message);
    tx.sign([treasury, custody]);
    const signature = await transactionSignature(tx);
    const simulation = await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: [senderAta.toBase58(), TREASURY_USDC.toBase58(), custodyAta.toBase58(), custody.publicKey.toBase58(), TREASURY.toBase58()] } });
    if (simulation.value.err) throw new Error("cancellation simulation failed");
    const [afterSender, afterTreasuryAta, afterCustodyAta, afterCustody, afterTreasuryNative] = simulation.value.accounts ?? [];
    if (!afterSender || !afterTreasuryAta || !afterTreasuryNative) throw new Error("cancellation readback missing");
    const closed = (account: { lamports: number; data: string[] } | null | undefined) => !account || (account.lamports === 0 && !account.data[0]);
    const treasuryNativeDelta = BigInt(afterTreasuryNative.lamports) - BigInt(treasuryLamports);
    if (readTokenAccount(afterSender, sender) !== (senderBefore?.amount ?? 0n) + amount + charge || readTokenAccount(afterTreasuryAta, TREASURY) !== treasuryAccount.amount - charge) throw new Error("cancellation token delta mismatch");
    if (!closed(afterCustodyAta) || !closed(afterCustody) || treasuryNativeDelta < reserve - GIFT_TREASURY_FEE_ALLOWANCE_LAMPORTS || treasuryNativeDelta > reserve + rent) throw new Error("cancellation native delta mismatch");
    const bytes = tx.serialize();
    if (bytes.length > 1232) throw new Error("cancellation transaction too large");
    const { data: saved, error } = await supabaseAdmin.from("vault_gifts").update({ cancel_blockhash: lifetime.blockhash, cancel_last_valid_block_height: lifetime.lastValidBlockHeight, cancel_signature: signature, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "cancelling").is("cancel_signature", null).select("*").maybeSingle();
    if (error || !saved) throw new Error("cancellation preparation save");
    return { gift: dto(saved), transaction: Array.from(bytes), signature, blockhash: lifetime.blockhash, lastValidBlockHeight: lifetime.lastValidBlockHeight };
  } catch (error) {
    await supabaseAdmin.from("vault_gifts").update({ status: "pending", cancel_blockhash: null, cancel_last_valid_block_height: null, cancel_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "cancelling").is("cancel_signature", null);
    throw error;
  }
}

export async function confirmGiftCancellation(privyUserId: string, id: string, signature: string): Promise<VaultGiftReceipt> {
  const row = await ownedGift(privyUserId, id);
  await assertReadableWallet(privyUserId, row.sender_wallet);
  if (row.status === "cancelled" && row.cancel_signature === signature) return { state: "confirmed", gift: dto(row) };
  if (row.status !== "cancelling" || !row.cancel_blockhash || row.cancel_last_valid_block_height === null || row.cancel_signature !== signature) throw new Error("gift is not awaiting cancellation confirmation");
  const { conn } = config();
  const receipt = await receiptState(conn, signature, row.cancel_blockhash, row.cancel_last_valid_block_height);
  if (receipt.state !== "confirmed") {
    if (receipt.state === "expired" || receipt.state === "failed") {
      const { error } = await supabaseAdmin.from("vault_gifts").update({ status: "pending", cancel_blockhash: null, cancel_last_valid_block_height: null, cancel_signature: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "cancelling").eq("cancel_signature", signature);
      if (error) throw new Error("cancellation retry reset");
    }
    return receipt;
  }
  const common = commonReceipt(receipt.tx, row.cancel_blockhash, row.custody_wallet);
  const custodyIndex = common?.accounts.indexOf(row.custody_wallet) ?? -1, senderIndex = common?.accounts.indexOf(row.sender_wallet) ?? -1;
  const amount = BigInt(row.amount_micro), charge = BigInt(row.reserve_charge_micro), reserve = BigInt(row.reserve_lamports);
  const valid = common && custodyIndex >= 0 && senderIndex >= 0 && receipt.tx.transaction.message.isAccountSigner(custodyIndex) && receipt.tx.transaction.message.isAccountSigner(senderIndex) && giftCancellationDeltasMatch(amount, charge, reserve, {
    senderMicro: tokenDelta(receipt.tx, row.sender_wallet),
    custodyMicro: tokenDelta(receipt.tx, row.custody_wallet),
    treasuryMicro: tokenDelta(receipt.tx, FEE_WALLET),
    custodyLamports: nativeDelta(receipt.tx, common.accounts, row.custody_wallet),
  });
  if (!valid) {
    await markReview(row, "cancel_signature", signature);
    return { state: "review" };
  }
  const now = new Date().toISOString();
  const { data, error } = await supabaseAdmin.from("vault_gifts").update({ status: "cancelled", cancelled_at: now, updated_at: now }).eq("id", row.id).eq("sender_privy_id", privyUserId).eq("status", "cancelling").eq("cancel_signature", signature).select("*").maybeSingle();
  if (error || !data) throw new Error("cancellation confirmation save");
  return { state: "confirmed", gift: dto(data) };
}

const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

async function giftByToken(token: string): Promise<GiftRow | null> {
  const { data, error } = await supabaseAdmin.from("vault_gifts").select("*").eq("claim_hash", await claimHash(token)).maybeSingle();
  if (error) throw new Error("gift lookup");
  return data;
}

/** An abandoned claim (never broadcast, expired or failed) goes back to pending so the friend can retry and the sender can still cancel. */
async function releaseStaleClaim(row: GiftRow): Promise<GiftRow> {
  if (row.status !== "claiming") return row;
  const fresh = Date.now() - Date.parse(row.updated_at) < 3 * 60_000;
  if (row.claim_signature && row.claim_blockhash && row.claim_last_valid_block_height !== null) {
    const receipt = await receiptState(config().conn, row.claim_signature, row.claim_blockhash, row.claim_last_valid_block_height);
    if (receipt.state !== "expired" && receipt.state !== "failed") return row;
  } else if (fresh) return row;
  let update = supabaseAdmin.from("vault_gifts").update({ status: "pending", claimed_by_privy_id: null, claimed_wallet: null, claim_signature: null, claim_blockhash: null, claim_last_valid_block_height: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("status", "claiming");
  update = row.claim_signature ? update.eq("claim_signature", row.claim_signature) : update.is("claim_signature", null);
  const { data, error } = await update.select("*").maybeSingle();
  if (error) throw new Error("claim release");
  return data ?? row;
}

async function senderName(privyUserId: string): Promise<string> {
  const { data } = await supabaseAdmin.from("account_profiles").select("display_name").eq("privy_user_id", privyUserId).maybeSingle();
  return (data?.display_name ?? "").trim().slice(0, 40);
}

export async function publicGift(token: string, viewer: string | null): Promise<PublicVaultGift> {
  const found = await giftByToken(token);
  if (!found) return { state: "unavailable", vaultId: "", amountMicro: "0", message: "", senderName: "" };
  const row = await releaseStaleClaim(found);
  return {
    state: publicGiftState(row.status as VaultGiftStatus),
    vaultId: row.vault_id,
    amountMicro: row.amount_micro,
    message: row.message,
    senderName: await senderName(row.sender_privy_id),
    ...(viewer && row.claimed_by_privy_id === viewer ? { claimedByYou: true } : {}),
  };
}

/** Private recovery: the link alone never proves ownership or permits another claim. */
export async function resumeGiftClaim(privyUserId: string, token: string, wallet: string) {
  await assertTradingWallet(privyUserId, wallet);
  const row = await giftByToken(token);
  if (!row || row.claimed_by_privy_id !== privyUserId || row.claimed_wallet !== wallet ||
      row.status !== "claimed" || !row.claim_signature) return null;
  return {
    wallet: row.claimed_wallet,
    vaultId: row.vault_id,
    amountMicro: row.amount_micro,
    claimSignature: row.claim_signature,
    claimConfirmed: true,
    recoveredClaim: true,
  };
}

export async function prepareGiftClaim(privyUserId: string, token: string, wallet: string) {
  await assertTradingWallet(privyUserId, wallet);
  const found = await giftByToken(token);
  if (!found) throw new Error("gift not found");
  const row = await releaseStaleClaim(found);
  if (row.status !== "pending") throw new Error("gift is not claimable");
  const { data: locked, error: lockError } = await supabaseAdmin.from("vault_gifts").update({ status: "claiming", claimed_by_privy_id: privyUserId, claimed_wallet: wallet, claim_signature: null, claim_blockhash: null, claim_last_valid_block_height: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("status", "pending").select("*").maybeSingle();
  if (lockError || !locked) throw new Error("claim preparation lock");
  try {
    const { secret, conn } = config();
    const treasury = await treasurySigner(secret), custody = await assertCustody(secret, row);
    const friend = new PublicKey(wallet), friendAta = getAssociatedTokenAddressSync(USDC, friend), custodyAta = getAssociatedTokenAddressSync(USDC, custody.publicKey);
    const amount = BigInt(row.amount_micro), reserve = BigInt(row.reserve_lamports);
    const [custodyAccount, friendInfo, custodyLamports, friendLamports, treasuryLamports, lifetime] = await Promise.all([
      getAccount(conn, custodyAta, "confirmed"), conn.getAccountInfo(friendAta, "confirmed"),
      conn.getBalance(custody.publicKey, "confirmed"), conn.getBalance(friend, "confirmed"), conn.getBalance(TREASURY, "confirmed"), conn.getLatestBlockhash("confirmed"),
    ]);
    const friendBefore = friendInfo ? await getAccount(conn, friendAta, "confirmed") : null;
    if (!custodyAccount.owner.equals(custody.publicKey) || !custodyAccount.mint.equals(USDC) || custodyAccount.isFrozen || custodyAccount.amount !== amount || BigInt(custodyLamports) !== reserve) throw new Error("custody balance mismatch");
    if (friendBefore && (!friendBefore.owner.equals(friend) || !friendBefore.mint.equals(USDC) || friendBefore.isFrozen)) throw new Error("friend token mismatch");
    const message = new TransactionMessage({ payerKey: treasury.publicKey, recentBlockhash: lifetime.blockhash, instructions: [
      ...smallTxBudgetIxs(100_000),
      new TransactionInstruction({ programId: MEMO_PROGRAM, keys: [{ pubkey: friend, isSigner: true, isWritable: false }], data: Buffer.from("Bóveda Market: regalo reclamado") }),
      createAssociatedTokenAccountIdempotentInstruction(treasury.publicKey, friendAta, friend, USDC),
      createTransferCheckedInstruction(custodyAta, USDC, friendAta, custody.publicKey, amount, 6),
      SystemProgram.transfer({ fromPubkey: custody.publicKey, toPubkey: friend, lamports: reserve }),
      createCloseAccountInstruction(custodyAta, treasury.publicKey, custody.publicKey),
    ] }).compileToV0Message();
    const tx = new VersionedTransaction(message);
    tx.sign([treasury, custody]);
    const signature = await transactionSignature(tx);
    const simulation = await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: [friendAta.toBase58(), custodyAta.toBase58(), custody.publicKey.toBase58(), friend.toBase58(), TREASURY.toBase58()] } });
    if (simulation.value.err) throw new Error("claim simulation failed");
    const [afterFriendAta, afterCustodyAta, afterCustody, afterFriend, afterTreasury] = simulation.value.accounts ?? [];
    if (!afterFriendAta || !afterFriend || !afterTreasury) throw new Error("claim readback missing");
    const closed = (account: { lamports: number; data: string[] } | null | undefined) => !account || (account.lamports === 0 && !account.data[0]);
    if (readTokenAccount(afterFriendAta, friend) !== (friendBefore?.amount ?? 0n) + amount) throw new Error("claim token delta mismatch");
    if (!closed(afterCustodyAta) || !closed(afterCustody) || BigInt(afterFriend.lamports) - BigInt(friendLamports) !== reserve || !giftTreasuryFeeWithinAllowance(BigInt(treasuryLamports), BigInt(afterTreasury.lamports))) throw new Error("claim native delta mismatch");
    const bytes = tx.serialize();
    if (bytes.length > 1232) throw new Error("claim transaction too large");
    const { data: saved, error } = await supabaseAdmin.from("vault_gifts").update({ claim_blockhash: lifetime.blockhash, claim_last_valid_block_height: lifetime.lastValidBlockHeight, claim_signature: signature, updated_at: new Date().toISOString() }).eq("id", row.id).eq("claimed_by_privy_id", privyUserId).eq("status", "claiming").is("claim_signature", null).select("*").maybeSingle();
    if (error || !saved) throw new Error("claim preparation save");
    return { transaction: Array.from(bytes), signature, vaultId: row.vault_id, amountMicro: row.amount_micro, baselineMicro: (friendBefore?.amount ?? 0n).toString() };
  } catch (error) {
    await supabaseAdmin.from("vault_gifts").update({ status: "pending", claimed_by_privy_id: null, claimed_wallet: null, claim_signature: null, claim_blockhash: null, claim_last_valid_block_height: null, updated_at: new Date().toISOString() }).eq("id", row.id).eq("claimed_by_privy_id", privyUserId).eq("status", "claiming").is("claim_signature", null);
    throw error;
  }
}

export async function confirmGiftClaim(privyUserId: string, token: string, signature: string): Promise<{ state: "pending" | "expired" | "failed" | "released" | "review" | "confirmed" }> {
  const row = await giftByToken(token);
  // Only server-verified expiry/failure releases a prepared signature. A browser journal
  // may still hold that obsolete attempt after the public lookup reconciles it.
  if (row?.status === "pending" && row.claim_signature === null) return { state: "released" };
  if (!row || row.claimed_by_privy_id !== privyUserId || row.claim_signature !== signature) throw new Error("gift is not awaiting this claim");
  if (row.status === "claimed") return { state: "confirmed" };
  if (row.status !== "claiming" || !row.claim_blockhash || row.claim_last_valid_block_height === null || !row.claimed_wallet) throw new Error("gift is not awaiting claim confirmation");
  const { conn } = config();
  const receipt = await receiptState(conn, signature, row.claim_blockhash, row.claim_last_valid_block_height);
  if (receipt.state !== "confirmed") {
    if (receipt.state === "expired" || receipt.state === "failed") await releaseStaleClaim(row);
    return { state: receipt.state };
  }
  const common = commonReceipt(receipt.tx, row.claim_blockhash, row.custody_wallet);
  const friendIndex = common?.accounts.indexOf(row.claimed_wallet) ?? -1;
  const valid = common && friendIndex >= 0 && receipt.tx.transaction.message.isAccountSigner(friendIndex) && giftClaimDeltasMatch(BigInt(row.amount_micro), BigInt(row.reserve_lamports), {
    friendMicro: tokenDelta(receipt.tx, row.claimed_wallet),
    custodyMicro: tokenDelta(receipt.tx, row.custody_wallet),
    treasuryMicro: tokenDelta(receipt.tx, FEE_WALLET),
    custodyLamports: nativeDelta(receipt.tx, common.accounts, row.custody_wallet),
    friendLamports: nativeDelta(receipt.tx, common.accounts, row.claimed_wallet),
  });
  if (!valid) {
    await markReview(row, "claim_signature", signature);
    return { state: "review" };
  }
  const now = new Date().toISOString();
  const { error } = await supabaseAdmin.from("vault_gifts").update({ status: "claimed", claimed_at: now, updated_at: now }).eq("id", row.id).eq("status", "claiming").eq("claim_signature", signature);
  if (error) throw new Error("claim confirmation save");
  // Link the friend to whoever sent the gift, never replacing an earlier referral.
  if (privyUserId !== row.sender_privy_id) await supabaseAdmin.from("referrals").insert({ referred_privy_id: privyUserId, affiliate_privy_id: row.sender_privy_id, wallet: row.claimed_wallet });
  return { state: "confirmed" };
}
