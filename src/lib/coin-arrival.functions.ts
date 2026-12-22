import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { coinReserveInput, coinChargeWithBuffer } from "@/lib/coin-arrival";

type Fail = { success: false; error: string };
export type CoinReserveQuote = { success: true; transaction: string | null; lamports: string; coinCharge: string; usdCharge: string; feeMicro: string; lastValidBlockHeight?: number };

/**
 * Activation + operations reserve for a Coinbase coin arrival, paid from the arriving cbBTC/TRUMP itself.
 * Same server-chosen activation fee as prepareGasRefill; the treasury pre-signs as fee payer, the user co-signs.
 */
export const prepareCoinReserve = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => coinReserveInput.parse(d))
  .handler(async ({ data, context }): Promise<CoinReserveQuote | Fail> => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    const secret = process.env["AFFILIATE_PAYOUT_SECRET_KEY"];
    if (!key || !secret) return { success: false, error: "La activación no está disponible ahora. Inténtalo de nuevo en unos minutos." };
    try {
      const { PublicKey } = await import("@solana/web3.js");
      const { heliusConnection } = await import("@/lib/solana-read.server");
      const { refillLamports, activationCharge, activationFee, activationKindFor, usedPools, treasuryCanRefill } = await import("@/lib/gas-refill");
      const { CHAIN_POOLS } = await import("@/lib/solana-data");
      const { VAULTS } = await import("@/lib/vaults");
      const pool = CHAIN_POOLS.find((p) => p.id === data.vault);
      const vault = VAULTS.find((v) => v.id === data.vault);
      if (!pool || !vault || !("swapDecimals" in pool)) return { success: false, error: "Esta bóveda no está disponible." };
      const conn = heliusConnection(key);
      const sol = BigInt(await conn.getBalance(new PublicKey(data.wallet), "confirmed"));
      const lamports = refillLamports(sol, "vault");
      // Already active: the normal deposit takes over and charges whatever applies.
      if (lamports <= 0n) return { success: true, transaction: null, lamports: "0", coinCharge: "0", usdCharge: "0", feeMicro: "0" };
      const { FEE_WALLET } = await import("@/lib/fees");
      const { TREASURY_SOL_LOW } = await import("@/lib/treasury-reserve");
      const treasury = BigInt(await conn.getBalance(new PublicKey(FEE_WALLET), "confirmed"));
      if (!treasuryCanRefill(treasury, lamports, TREASURY_SOL_LOW)) return { success: false, error: "La activación automática no está disponible en este momento. Inténtalo más tarde. No se movió dinero." };
      const SOL = "So11111111111111111111111111111111111111112", USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
      const q = await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOL}&outputMint=${USDC}&amount=${lamports}&slippageBps=50`, { signal: AbortSignal.timeout(20_000) });
      if (!q.ok) throw new Error("quote");
      const out = ((await q.json()) as { outAmount?: string }).outAmount;
      if (!out || !/^\d+$/.test(out)) throw new Error("quote amount");
      // Activation kind decided server-side exactly like the dollar activation: open vaults + cached vault history.
      let openIds: string[] = [], past: string[] = [];
      try { const { readDlmmPositions } = await import("@/lib/dlmm.server"); openIds = (await readDlmmPositions(conn, new PublicKey(data.wallet))).map((p) => p.vaultId); } catch { openIds = []; }
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: rows } = await supabaseAdmin.from("vault_tx_cache").select("records").eq("wallet", data.wallet).limit(2000);
        past = usedPools((rows ?? []).flatMap((r) => Array.isArray(r.records) ? (r.records as { kind?: string; pool?: string }[]) : []));
      } catch { past = []; }
      past = [...new Set([...past, ...VAULTS.filter((v) => openIds.includes(v.id)).map((v) => v.pool)])];
      const kind = activationKindFor(openIds.length > 0, past, vault.pool, false);
      const usd = activationCharge(BigInt(out), kind);
      // Exact-output quote: how much of the arriving coin equals that dollar charge.
      const c = await fetch(`https://lite-api.jup.ag/swap/v1/quote?inputMint=${pool.mint}&outputMint=${USDC}&amount=${usd}&swapMode=ExactOut&slippageBps=50`, { signal: AbortSignal.timeout(20_000) });
      if (!c.ok) throw new Error("coin quote");
      const inAmount = ((await c.json()) as { inAmount?: string }).inAmount;
      if (!inAmount || !/^\d+$/.test(inAmount)) throw new Error("coin quote amount");
      const coinCharge = coinChargeWithBuffer(BigInt(inAmount));
      const base = { success: true as const, lamports: lamports.toString(), coinCharge: coinCharge.toString(), usdCharge: usd.toString(), feeMicro: activationFee(kind).toString() };
      if (data.quoteOnly) return { ...base, transaction: null };
      const { buildCoinGasRefill } = await import("@/lib/affiliate.server");
      let lastValidBlockHeight = 0;
      const transaction = await buildCoinGasRefill(key, secret, FEE_WALLET, data.wallet, lamports, pool.mint, pool.swapDecimals, coinCharge, (h) => { lastValidBlockHeight = h; });
      if (BigInt(base.feeMicro) === activationFee("new")) { const { recordActivationAttempt } = await import("@/lib/activation-trial.server"); await recordActivationAttempt(context.privyUserId, data.wallet, transaction, BigInt(base.feeMicro), lastValidBlockHeight); }
      return { ...base, transaction, lastValidBlockHeight };
    } catch (e) {
      console.error("coin reserve failed", e instanceof Error ? e.message : "unknown");
      return { success: false, error: "No se pudo preparar la activación con tu moneda. Revisa que llegó completa e inténtalo de nuevo. No se movió dinero." };
    }
  });
