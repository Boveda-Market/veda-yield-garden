import { createServerFn } from "@tanstack/react-start";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { pilotInput, signatureInput, signerKeys, type PilotStatus } from "@/lib/pilot-deposit";

/** Re-simulates the chosen deposit and returns it only when budget and position verify. */
export const preparePilotDeposit = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => pilotInput.parse(input))
  .handler(async ({ data, context }) => {
    { const { assertTradingWallet } = await import("@/lib/trade-guard.server"); await assertTradingWallet(context.privyUserId, data.wallet); }
    const key = process.env["HELIUS_API_KEY"];
    if (!key) throw new Error("La conexión de Solana no está configurada.");
    const { simulateDeposit } = await import("@/lib/deposit-simulation.server");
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
      const tx = await heliusConnection(key).getTransaction(data.signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
      if (!tx) return { status: "pending" };
      // Only report on transactions signed by one of the caller's own wallets. The fee payer alone is not enough:
      // the treasury pays the network cost of reserve refills, and the person's wallet co-signs.
      const signers = signerKeys(tx.transaction.message.staticAccountKeys.map((k) => k.toBase58()), tx.transaction.message.header.numRequiredSignatures);
      const { assertReadableWallet } = await import("@/lib/trade-guard.server");
      try { if (!signers.length) throw new Error("no signer"); await Promise.any(signers.map((signer) => assertReadableWallet(context.privyUserId, signer))); } catch { return { status: "pending" }; }
      if (status.err) return { status: "failed" };
      return { status: status.confirmationStatus === "finalized" ? "finalized" : status.confirmationStatus === "confirmed" ? "confirmed" : "pending" };
    } catch {
      throw new Error("No se pudo consultar el estado de la transacción.");
    }
  });
