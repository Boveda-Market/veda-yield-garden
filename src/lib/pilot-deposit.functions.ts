import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { pilotInput, signatureInput, type PilotStatus } from "@/lib/pilot-deposit";

/** Re-simulates the chosen deposit and returns it only when budget and position verify. */
export const preparePilotDeposit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => pilotInput.parse(input))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    const { simulateDeposit } = await import("@/lib/deposit-simulation.server");
    // 90-day trial: after taking the $5 back, opening a vault again first pays the activation (sent through the usual activation card).
    if (!data.position && !data.migrate) {
      let due = false;
      try { const { reactivationPending } = await import("@/lib/activation-trial.server"); due = await reactivationPending(key, context.privyUserId, true); } catch { due = false; }
      if (due) { const { simulationDisplay } = await import("@/lib/deposit-simulation"); return { success: false, stage: "reserve", message: "Activa tu cuenta para abrir esta bóveda.", ...simulationDisplay(data.amount), sent: false }; }
    }
    return simulateDeposit(key, data, { preparePilot: true });
  });

export const pilotDepositStatus = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => signatureInput.parse(input))
  .handler(async ({ data, context }): Promise<{ status: PilotStatus }> => {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    const { heliusConnection } = await import("@/lib/solana-read.server");
    try {
      const { value } = await heliusConnection(key).getSignatureStatuses([data.signature], { searchTransactionHistory: true });
      const status = value[0];
      if (!status) return { status: "pending" };
      // Only report on transactions paid by one of the caller's own wallets.
      const tx = await heliusConnection(key).getTransaction(data.signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
      if (!tx) return { status: "pending" };
      const payer = tx.transaction.message.staticAccountKeys[0]?.toBase58();
      const { assertReadableWallet } = await import("@/lib/trade-guard.server");
      try { if (!payer) throw new Error("no payer"); await assertReadableWallet(context.privyUserId, payer); } catch { return { status: "pending" }; }
      if (status.err) return { status: "failed" };
      return { status: status.confirmationStatus === "finalized" ? "finalized" : status.confirmationStatus === "confirmed" ? "confirmed" : "pending" };
    } catch {
      throw new Error("No se pudo consultar el estado de la transacción.");
    }
  });
