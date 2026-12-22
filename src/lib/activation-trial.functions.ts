import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { solanaAddressSchema } from "@/lib/solana-data";

type ExitResult =
  | { success: true; trial: false; open: boolean }
  | { success: true; trial: true; pending: true }
  | { success: true; trial: true; pending: false; transaction: string; refundMicro: string; sellMicro: string; toAddress: string; sellId: string }
  | { success: false; error: string };

/** 90-day trial exit: decides server-side whether this Coinbase sale returns the $5 with no withdrawal fee, and prepares that single transaction. */
export const prepareTrialExit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((d: unknown) => z.object({ wallet: solanaAddressSchema }).parse(d))
  .handler(async ({ data, context }): Promise<ExitResult> => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"], secret = process.env["AFFILIATE_PAYOUT_SECRET_KEY"];
    if (!key || !secret) return { success: false, error: "No se pudo preparar tu salida sin costo. Inténtalo de nuevo en unos minutos. No se movió dinero." };
    try {
      const { prepareTrialExit: prepare } = await import("@/lib/activation-trial.server");
      return { success: true, ...(await prepare(key, secret, context.privyUserId, data.wallet)) };
    } catch (e) {
      console.error("trial exit failed", e instanceof Error ? e.message : "unknown");
      return { success: false, error: "No se pudo preparar tu salida sin costo. Inténtalo de nuevo en unos minutos. No se movió dinero." };
    }
  });

/** Marks the refund as paid once the network confirms the signed exit. */
export const settleTrialExit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .handler(async ({ context }) => {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return { status: null };
    try { const { settleTrialExit: settle } = await import("@/lib/activation-trial.server"); return { status: await settle(key, context.privyUserId) }; }
    catch { return { status: null }; }
  });

/** Whether to show the 90-day offer next to the Coinbase exit. */
export const trialOffer = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .handler(async ({ context }) => {
    try { const { trialIsOpen } = await import("@/lib/activation-trial.server"); return { open: await trialIsOpen(context.privyUserId) }; }
    catch { return { open: false }; }
  });
