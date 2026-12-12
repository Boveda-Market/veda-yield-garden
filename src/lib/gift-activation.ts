/** Browser-side sequencing only. Every operation still uses the protected server builders and wallet signer. */
export type GiftActivationJournal = {
  wallet: string; vaultId: string; amountMicro: string;
  claimSignature?: string; claimConfirmed?: boolean;
  depositAttempted?: boolean; depositSignature?: string; depositConfirmed?: boolean;
};
export type GiftActivationPhase = "claim" | "deposit" | "done";
export type GiftActivationServices = {
  prepareClaim: () => Promise<{ transaction: number[]; signature: string; vaultId: string; amountMicro: string }>;
  confirmClaim: (signature: string) => Promise<{ state: string }>;
  prepareDeposit: (amount: string, vaultId: string, position?: string) => Promise<{ success: boolean; prepared?: { transaction: string }; existingPosition?: string }>;
  confirmDeposit: (signature: string) => Promise<{ status: string }>;
  sign: (bytes: Uint8Array) => Promise<string>;
  save: (journal: GiftActivationJournal) => void;
  phase: (phase: GiftActivationPhase) => void;
  wait: () => Promise<void>;
};
export class GiftActivationError extends Error {
  constructor(public readonly kind: "pending" | "claim" | "deposit" | "uncertain") { super(kind); }
}
export const giftAmountText = (micro: string) => (Number(micro) / 1e6).toFixed(6).replace(/\.?0+$/, "");

export async function activateGift(journal: GiftActivationJournal, services: GiftActivationServices) {
  // Persist each signature before polling; re-entry only checks it, never builds a second payment.
  const save = () => services.save({ ...journal });
  if (!journal.claimConfirmed) {
    services.phase("claim");
    if (!journal.claimSignature) {
      // Nothing was signed yet: a failed preparation is safe to retry, so report it as a claim failure.
      const prepared = await services.prepareClaim().catch(() => { throw new GiftActivationError("claim"); });
      if (prepared.vaultId !== journal.vaultId || prepared.amountMicro !== journal.amountMicro) throw new GiftActivationError("claim");
      journal.claimSignature = prepared.signature; save();
      try { await services.sign(Uint8Array.from(prepared.transaction)); } catch { /* Confirm the expected treasury-payer signature even if the wallet response was lost. */ }
    }
    let confirmed = false;
    for (let i = 0; i < 40; i++) {
      const result = await services.confirmClaim(journal.claimSignature).catch(() => ({ state: "pending" }));
      if (result.state === "confirmed") { confirmed = true; break; }
      if (result.state === "failed" || result.state === "expired" || result.state === "released") {
        delete journal.claimSignature; save(); throw new GiftActivationError("claim");
      }
      if (result.state === "review") throw new GiftActivationError("pending");
      await services.wait();
    }
    if (!confirmed) throw new GiftActivationError("pending");
    journal.claimConfirmed = true; save();
  }
  services.phase("deposit");
  if (!journal.depositConfirmed) {
    if (!journal.depositSignature) {
      if (journal.depositAttempted) throw new GiftActivationError("uncertain");
      const amount = giftAmountText(journal.amountMicro);
      let prepared = await services.prepareDeposit(amount, journal.vaultId);
      if (!prepared.success && prepared.existingPosition) prepared = await services.prepareDeposit(amount, journal.vaultId, prepared.existingPosition);
      if (!prepared.success || !prepared.prepared) throw new GiftActivationError("deposit");
      journal.depositAttempted = true; save();
      try { journal.depositSignature = await services.sign(Uint8Array.from(atob(prepared.prepared.transaction), c => c.charCodeAt(0))); }
      catch { throw new GiftActivationError("uncertain"); }
      save();
    }
    let confirmed = false;
    for (let i = 0; i < 40; i++) {
      const result = await services.confirmDeposit(journal.depositSignature).catch(() => ({ status: "pending" }));
      if (result.status === "confirmed" || result.status === "finalized") { confirmed = true; break; }
      if (result.status === "failed") {
        delete journal.depositSignature; delete journal.depositAttempted; save(); throw new GiftActivationError("deposit");
      }
      await services.wait();
    }
    if (!confirmed) throw new GiftActivationError("pending");
    journal.depositConfirmed = true; save();
  }
  services.phase("done");
  return journal;
}