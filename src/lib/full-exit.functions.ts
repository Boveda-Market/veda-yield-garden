import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { solanaAddressSchema } from "@/lib/solana-data";
import type { FullExit, FullExitQuote } from "@/lib/full-exit.server";

const FAILED = "No se pudo preparar tu retiro. Inténtalo de nuevo en unos minutos. No se movió dinero.";

/** «Retirar todo a Coinbase», step 1: the exact order that leaves the account at zero (only with every vault closed). */
export const quoteFullExit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).parse(d))
  .handler(async ({ data, context }): Promise<FullExitQuote> => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return { available: false };
    try { const { quoteFullExit: quote } = await import("@/lib/full-exit.server"); return await quote(key, context.privyUserId, data.wallet); }
    catch (e) { console.error("full exit quote failed", e instanceof Error ? e.message : "unknown"); return { available: false }; }
  });

/** Step 3: the single treasury-paid transaction for the order Coinbase reports. */
export const prepareFullExit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).parse(d))
  .handler(async ({ data, context }): Promise<({ success: true } & FullExit) | { success: false; error: string }> => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"], secret = process.env["AFFILIATE_PAYOUT_SECRET_KEY"];
    if (!key || !secret) return { success: false, error: FAILED };
    try { const { prepareFullExit: prepare } = await import("@/lib/full-exit.server"); return { success: true, ...(await prepare(key, secret, context.privyUserId, data.wallet)) }; }
    catch (e) { console.error("full exit failed", e instanceof Error ? e.message : "unknown"); return { success: false, error: FAILED }; }
  });
