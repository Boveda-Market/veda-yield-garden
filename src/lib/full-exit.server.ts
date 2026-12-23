import { FEE_WALLET } from "@/lib/fees";
import { USDC_MINT } from "@/lib/solana-data";
import { TRIAL_REFUND_MICRO } from "@/lib/activation-trial";
import { exitReserveLamports, exitReserveValue, maxSellMicro, planFullExit, sellAmountText, EXIT_MIN_SELL_MICRO } from "@/lib/full-exit";
import type { Connection } from "@solana/web3.js";

const SOL_MINT = "So11111111111111111111111111111111111111112";

/** Market value in dollars of this much reserve (same public quote the reserve refill uses). */
async function reserveMarketMicro(lamports: bigint) {
  if (lamports <= 0n) return 0n;
  const q = await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOL_MINT}&outputMint=${USDC_MINT.toString()}&amount=${lamports}&slippageBps=50`, { signal: AbortSignal.timeout(20_000) });
  if (!q.ok) throw new Error("quote");
  const out = ((await q.json()) as { outAmount?: string }).outAmount;
  if (!out || !/^\d+$/.test(out)) throw new Error("quote amount");
  return BigInt(out);
}

/** Everything the exit depends on, read fresh from the network: open vaults, dollars, reserve and the 90-day refund. */
async function readAccount(conn: Connection, privyUserId: string, wallet: string) {
  const { PublicKey } = await import("@solana/web3.js");
  const owner = new PublicKey(wallet);
  const { readDlmmPositions } = await import("@/lib/dlmm.server");
  const { trialRefundState } = await import("@/lib/activation-trial.server");
  const [positions, accounts, sol] = await Promise.all([
    readDlmmPositions(conn, owner),
    conn.getParsedTokenAccountsByOwner(owner, { mint: new PublicKey(USDC_MINT.toString()) }, "confirmed"),
    conn.getBalance(owner, "confirmed"),
  ]);
  const usdcMicro = accounts.value.reduce((a, x) => a + BigInt((x.account.data.parsed as { info: { tokenAmount: { amount: string } } }).info.tokenAmount.amount), 0n);
  const openVaults = positions.length;
  // The refund scan is only worth running once the vaults are closed.
  const refund = openVaults === 0 ? await trialRefundState(conn, privyUserId, wallet) : "none";
  const lamports = exitReserveLamports(BigInt(sol));
  const reserveMicro = openVaults === 0 ? exitReserveValue(await reserveMarketMicro(lamports)) : 0n;
  return { openVaults, usdcMicro, lamports, reserveMicro, refund, allSol: lamports === BigInt(sol) };
}

export type FullExitQuote =
  | { available: false }
  | { available: true; amount: string; usdcMicro: string; reserveMicro: string; refundMicro: string; feeMicro: string };

/** Step 1: the exact Coinbase order that empties the account. Not offered with a vault open, a refund in flight or too little to sell. */
export async function quoteFullExit(apiKey: string, privyUserId: string, wallet: string): Promise<FullExitQuote> {
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const acct = await readAccount(heliusConnection(apiKey), privyUserId, wallet);
  if (acct.openVaults > 0 || acct.refund === "pending") return { available: false };
  const refundMicro = acct.refund === "ready" ? TRIAL_REFUND_MICRO : 0n;
  const sell = maxSellMicro(acct.usdcMicro + acct.reserveMicro + refundMicro, refundMicro > 0n);
  if (sell < EXIT_MIN_SELL_MICRO) return { available: false };
  const plan = planFullExit({ openVaults: 0, usdcMicro: acct.usdcMicro, reserveMicro: acct.reserveMicro, refundMicro, sellMicro: sell });
  if (!plan.ok) return { available: false };
  return { available: true, amount: sellAmountText(sell), usdcMicro: acct.usdcMicro.toString(), reserveMicro: acct.reserveMicro.toString(), refundMicro: refundMicro.toString(), feeMicro: plan.feeMicro.toString() };
}

export type FullExit =
  | { ready: false; reason: "vaults" | "changed" | "pending" | "none" }
  | { ready: true; transaction: string; sellId: string; sellMicro: string; usdcMicro: string; reserveMicro: string; refundMicro: string; feeMicro: string; empty: boolean };

/**
 * Step 3: one atomic transaction, paid and pre-signed by the treasury, for the order Coinbase itself reports: the treasury buys back the
 * operations reserve, returns the $5 when the 90-day trial applies, and the wallet sends the whole order to Coinbase (plus the withdrawal fee outside the trial).
 */
export async function prepareFullExit(apiKey: string, secret: string, privyUserId: string, wallet: string): Promise<FullExit> {
  const { coinbasePendingSell } = await import("@/lib/coinbase-offramp.server");
  const sell = await coinbasePendingSell(privyUserId);
  const { solanaAddressSchema } = await import("@/lib/solana-data");
  if (!sell || !solanaAddressSchema.safeParse(sell.toAddress).success || !/^\d+(\.\d{1,6})?$/.test(sell.amount)) return { ready: false, reason: "none" };
  const [whole, frac = ""] = sell.amount.split(".");
  const sellMicro = BigInt(whole!) * 1_000_000n + BigInt(frac.padEnd(6, "0"));
  const { heliusConnection } = await import("@/lib/solana-read.server");
  const conn = heliusConnection(apiKey);
  const acct = await readAccount(conn, privyUserId, wallet);
  if (acct.refund === "pending") return { ready: false, reason: "pending" };
  const refundMicro = acct.refund === "ready" ? TRIAL_REFUND_MICRO : 0n;
  const plan = planFullExit({ openVaults: acct.openVaults, usdcMicro: acct.usdcMicro, reserveMicro: acct.reserveMicro, refundMicro, sellMicro });
  if (!plan.ok) return { ready: false, reason: plan.reason };
  let lastValidBlockHeight = 0;
  const transaction = await buildFullExit(conn, secret, wallet, sell.toAddress, { sellMicro, feeMicro: plan.feeMicro, lamports: acct.lamports, payMicro: plan.reservePayMicro + plan.refundMicro }, (h) => { lastValidBlockHeight = h; });
  if (refundMicro > 0n) {
    const { lockTrialRefund } = await import("@/lib/activation-trial.server");
    // Another request already locked this refund: this transaction is discarded and never leaves the server.
    if (!(await lockTrialRefund(privyUserId, transaction, lastValidBlockHeight))) return { ready: false, reason: "pending" };
  }
  return { ready: true, transaction, sellId: sell.id, sellMicro: sellMicro.toString(), usdcMicro: acct.usdcMicro.toString(), reserveMicro: plan.reservePayMicro.toString(), refundMicro: refundMicro.toString(), feeMicro: plan.feeMicro.toString(), empty: acct.allSol };
}

async function buildFullExit(conn: Connection, secret: string, user: string, coinbaseAddress: string, amounts: { sellMicro: bigint; feeMicro: bigint; lamports: bigint; payMicro: bigint }, onExpiry: (height: number) => void) {
  const { Keypair, PublicKey, SystemProgram, TransactionMessage, VersionedTransaction } = await import("@solana/web3.js");
  const { createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction, getAssociatedTokenAddressSync } = await import("@solana/spl-token");
  const bs58 = (await import("bs58")).default;
  const s = secret.trim();
  const kp = Keypair.fromSecretKey(s.startsWith("[") ? Uint8Array.from(JSON.parse(s) as number[]) : bs58.decode(s));
  if (kp.publicKey.toBase58() !== FEE_WALLET) throw new Error("treasury key mismatch");
  if (user === FEE_WALLET) throw new Error("treasury cannot exit");
  const owner = new PublicKey(user), dest = new PublicKey(coinbaseAddress), mint = new PublicKey(USDC_MINT.toString());
  const treasuryAta = getAssociatedTokenAddressSync(mint, kp.publicKey);
  const userAta = getAssociatedTokenAddressSync(mint, owner, true);
  const destAta = getAssociatedTokenAddressSync(mint, dest, true);
  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
  const { smallTxBudgetIxs } = await import("@/lib/compute-budget");
  const message = new TransactionMessage({ payerKey: kp.publicKey, recentBlockhash: blockhash, instructions: [
    ...smallTxBudgetIxs(120_000),
    createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, userAta, owner, mint),
    // The reserve goes to the treasury and its dollar value (plus the refund) comes back in the same transaction.
    ...(amounts.lamports > 0n ? [SystemProgram.transfer({ fromPubkey: owner, toPubkey: kp.publicKey, lamports: amounts.lamports })] : []),
    ...(amounts.payMicro > 0n ? [createTransferCheckedInstruction(treasuryAta, mint, userAta, kp.publicKey, amounts.payMicro, 6)] : []),
    createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, destAta, dest, mint),
    createTransferCheckedInstruction(userAta, mint, destAta, owner, amounts.sellMicro, 6),
    ...(amounts.feeMicro > 0n ? [createTransferCheckedInstruction(userAta, mint, treasuryAta, owner, amounts.feeMicro, 6)] : []),
  ] }).compileToV0Message();
  const tx = new VersionedTransaction(message);
  tx.sign([kp]);
  const sim = await conn.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
  if (sim.value.err) throw new Error("simulation failed");
  onExpiry(lastValidBlockHeight);
  return Buffer.from(tx.serialize()).toString("base64");
}
