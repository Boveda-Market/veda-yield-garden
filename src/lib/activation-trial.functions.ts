import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";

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
