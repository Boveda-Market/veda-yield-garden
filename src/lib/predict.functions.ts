import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { solanaAddressSchema } from "@/lib/solana-data";
import { MARKET_ID_RE, PREDICT_ASSETS, PREDICT_WINDOWS, validPredictAmount } from "@/lib/predict";

const FAIL = "No se pudo preparar la predicción. Inténtalo de nuevo; no se ha movido dinero.";
const helius = () => process.env["HELIUS_API_KEY"];
const b64 = z.string().min(100).max(4000).regex(/^[A-Za-z0-9+/=]+$/);

export const getLiveRounds = createServerFn({ method: "GET" }).handler(async () => {
  try { const { listRounds } = await import("@/lib/predict.server"); return { success: true as const, rounds: await listRounds() }; }
  catch (e) { console.error("[predict] rounds", e instanceof Error ? e.message : e); return { success: false as const, rounds: [] }; }
});

/** Price to beat of one live or recent round, read from Polymarket (cached server-side, so visitors cannot amplify upstream calls). */
export const getPriceToBeat = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => z.object({
    asset: z.enum(PREDICT_ASSETS),
    window: z.enum(PREDICT_WINDOWS),
    openTime: z.number().int().refine((t) => t % 300 === 0 && Math.abs(t - Date.now() / 1000) < 2 * 86_400),
  }).strict().parse(i))
  .handler(async ({ data }) => {
    try { const { priceToBeat } = await import("@/lib/price-to-beat.server"); return { success: true as const, value: await priceToBeat(data.asset, data.window, data.openTime) }; }
    catch (e) { console.error("[predict] price to beat", e instanceof Error ? e.message : e); return { success: false as const, value: null }; }
  });

export const getPastRounds = createServerFn({ method: "GET" }).handler(async () => {
  try { const { listPastRounds } = await import("@/lib/predict.server"); return { success: true as const, rounds: await listPastRounds() }; }
  catch (e) { console.error("[predict] past", e instanceof Error ? e.message : e); return { success: false as const, rounds: [] }; }
});

export const getPredictPositions = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(i))
  .handler(async ({ data, context }) => {
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch { return { success: false as const, positions: [] }; }
    try { const { listPositions } = await import("@/lib/predict.server"); return { success: true as const, positions: await listPositions(data.wallet) }; }
    catch { return { success: false as const, positions: [] }; }
  });

/** Venue history for the caller's own wallet: recent orders that did not enter their round and were refunded. */
export const getPredictRefunds = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ wallet: solanaAddressSchema }).strict().parse(i))
  .handler(async ({ data, context }) => {
    try { const { assertReadableWallet } = await import("@/lib/trade-guard.server"); await assertReadableWallet(context.privyUserId, data.wallet); } catch { return { success: false as const, refunds: [] }; }
    try { const { listRefunds } = await import("@/lib/predict.server"); return { success: true as const, refunds: await listRefunds(data.wallet) }; }
    catch { return { success: false as const, refunds: [] }; }
  });

/** Fill state of the caller's just-submitted order so the app never claims an entry that was refunded. */
export const getPredictOrderStatus = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ order: solanaAddressSchema, ticket: z.string().min(20).max(64) }).strict().parse(i))
  .handler(async ({ data, context }) => {
    // Only orders this server prepared for the caller (signed ticket) can be looked up.
    const { ticketValid } = await import("@/lib/issued-ticket.server");
    if (!(await ticketValid("predict-order", context.privyUserId, data.order, data.ticket))) return { success: false as const, state: "pending" as const };
    try { const { orderStatus } = await import("@/lib/predict.server"); return { success: true as const, state: await orderStatus(data.order) }; }
    catch (e) { console.error("[predict] order status", e instanceof Error ? e.message : e); return { success: false as const, state: "pending" as const }; }
  });

export const preparePredictBuy = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({
    wallet: solanaAddressSchema,
    marketId: z.string().regex(MARKET_ID_RE),
    isYes: z.boolean(),
    amount: z.string().regex(/^\d{1,12}$/).transform((v) => BigInt(v)).refine(validPredictAmount),
  }).strict().parse(i))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const k = helius(); if (!k) return { success: false as const, error: FAIL };
    try {
      const { buildBuy } = await import("@/lib/predict.server");
      const built = await buildBuy(k, data);
      const { issueTicket } = await import("@/lib/issued-ticket.server");
      return { success: true as const, ...built, orderTicket: built.orderPubkey ? await issueTicket("predict-order", context.privyUserId, built.orderPubkey) : null };
    }
    catch (e) {
      console.error("[predict] buy", e instanceof Error ? e.message : e);
      // The venue also needs a little network reserve to open the position: offer the one-tap refill instead of a dead end.
      if (e instanceof Error && /INSUFFICIENT_FUNDS/.test(e.message)) {
        try {
          const { PublicKey } = await import("@solana/web3.js");
          const { heliusConnection } = await import("@/lib/helius.server");
          const { SOL_RESERVE_LAMPORTS } = await import("@/lib/wallet-actions");
          const sol = BigInt(await heliusConnection(k).getBalance(new PublicKey(data.wallet), "confirmed"));
          if (sol < SOL_RESERVE_LAMPORTS) return { success: false as const, reserve: true as const, error: "Te falta un poco de reserva de operaciones para entrar a la ronda." };
        } catch { /* fall through */ }
      }
      const { isRpcBusy } = await import("@/lib/helius.server");
      return { success: false as const, error: FAIL, ...(isRpcBusy(e) ? { busy: true as const } : {}) };
    }
  });

export const preparePredictSell = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ wallet: solanaAddressSchema, position: solanaAddressSchema }).strict().parse(i))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const k = helius(); if (!k) return { success: false as const, error: FAIL };
    try { const { buildSell } = await import("@/lib/predict.server"); return { success: true as const, ...(await buildSell(k, data)) }; }
    catch (e) { console.error("[predict] sell", e instanceof Error ? e.message : e); return { success: false as const, error: FAIL }; }
  });

export const preparePredictClaim = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ wallet: solanaAddressSchema, position: solanaAddressSchema }).strict().parse(i))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const k = helius(); if (!k) return { success: false as const, error: "No se pudo preparar el cobro. Si ya se acreditó, el USDC está en tu wallet." };
    try { const { buildClaim } = await import("@/lib/predict.server"); return { success: true as const, ...(await buildClaim(k, data)) }; }
    catch (e) { console.error("[predict] claim", e instanceof Error ? e.message : e); return { success: false as const, error: "No se pudo preparar el cobro. Si ya se acreditó, el USDC está en tu wallet." }; }
  });

export const executePredict = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({ wallet: solanaAddressSchema, signed: b64, context: z.string().max(8000) }).strict().parse(i))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    try { const { execute } = await import("@/lib/predict.server"); return { success: true as const, signature: await execute(data.wallet, data.signed, data.context) }; }
    catch (e) { console.error("[predict] execute", e instanceof Error ? e.message : e); return { success: false as const, error: "No se pudo enviar la predicción. Revisa tu saldo e inténtalo de nuevo." }; }
  });

/** Best-effort conversion log for confirmed real-money plays; verified against venue state without Helius calls. */
export const recordPredictRealPlay = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((i: unknown) => z.object({
    wallet: solanaAddressSchema,
    signature: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{64,88}$/),
    marketId: z.string().regex(MARKET_ID_RE),
    asset: z.enum(PREDICT_ASSETS),
    window: z.enum(PREDICT_WINDOWS),
    side: z.enum(["up", "down"]),
    costMicro: z.string().regex(/^\d{1,12}$/).transform((v) => BigInt(v)).refine(validPredictAmount),
    order: solanaAddressSchema.optional(),
    ticket: z.string().min(20).max(64).optional(),
  }).strict().parse(i))
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    try {
      const { assertReadableWallet } = await import("@/lib/trade-guard.server");
      await assertReadableWallet(context.privyUserId, data.wallet);
      const { orderStatus, listPositions } = await import("@/lib/predict.server");
      let confirmed = false;
      if (data.order || data.ticket) {
        if (!data.order || !data.ticket) return { ok: false };
        const { ticketValid } = await import("@/lib/issued-ticket.server");
        if (!(await ticketValid("predict-order", context.privyUserId, data.order, data.ticket))) return { ok: false };
        confirmed = (await orderStatus(data.order).catch(() => "pending")) === "filled";
      }
      if (!confirmed) {
        const positions = await listPositions(data.wallet).catch(() => []);
        confirmed = positions.some((p) => p.marketId === data.marketId);
      }
      if (!confirmed) return { ok: false };
      const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
      const { error } = await db.from("predict_real_plays").upsert({
        signature: data.signature,
        privy_user_id: context.privyUserId,
        wallet: data.wallet,
        market_id: data.marketId,
        asset: data.asset,
        round_window: data.window,
        side: data.side,
        cost_micro: Number(data.costMicro),
        ...(data.order ? { order_pubkey: data.order } : {}),
      }, { onConflict: "signature", ignoreDuplicates: true });
      return { ok: !error };
    } catch { return { ok: false }; }
  });
