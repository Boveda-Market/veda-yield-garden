import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { pilotInput, signatureInput, trackInput, transientPreparation, type PilotStatus, type TrackedStatus } from "@/lib/pilot-deposit";

/** Re-simulates the chosen deposit and returns it only when budget and position verify. */
export const preparePilotDeposit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => pilotInput.parse(input))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet, assertAdvancedActivated } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); await assertAdvancedActivated(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    const { simulateDeposit } = await import("@/lib/deposit-simulation.server");
    const first = await simulateDeposit(key, data, { preparePilot: true });
    if (!transientPreparation(first)) return first;
    // Read-only simulation: one more try here saves the phone a round trip on a weak signal. Nothing is signed.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return simulateDeposit(key, data, { preparePilot: true });
  });

export const pilotDepositStatus = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => signatureInput.parse(input))
  .handler(async ({ data, context }): Promise<{ status: PilotStatus }> => {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    try {
      const { sentStatus } = await import("@/lib/pilot-status.server");
      const status = await sentStatus(key, context.privyUserId, data.signature);
      return { status: status === "expired" ? "pending" : status };
    } catch {
      throw new Error("No se pudo consultar el estado de la transacción.");
    }
  });

/** Same status read, plus the signed bytes this browser already sent: re-sends them unchanged while valid and reports "expired" once they can never land. */
export const trackSentTransaction = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => trackInput.parse(input))
  .handler(async ({ data, context }): Promise<{ status: TrackedStatus }> => {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    try {
      const { sentStatus } = await import("@/lib/pilot-status.server");
      return { status: await sentStatus(key, context.privyUserId, data.signature, data.signed) };
    } catch {
      throw new Error("No se pudo consultar el estado de la transacción.");
    }
  });
