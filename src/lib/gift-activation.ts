/** Browser-side sequencing only. Every operation still uses the protected server builders and wallet signer. */
export type GiftActivationJournal = {
  wallet: string;
  vaultId: string;
  amountMicro: string;
  claimSignature?: string;
  claimConfirmed?: boolean;
  /** Restored without a local deposit receipt: never silently add to an already open vault. */
  recoveredClaim?: boolean;
  depositAttempted?: boolean;
  depositSignature?: string;
  depositConfirmed?: boolean;
};
export type GiftActivationPhase = "claim" | "deposit" | "done";
export type GiftActivationServices = {
  prepareClaim: () => Promise<{
    transaction: number[];
    signature: string;
    vaultId: string;
    amountMicro: string;
  }>;
  confirmClaim: (signature: string) => Promise<{ state: string }>;
  prepareDeposit: (
    amount: string,
    vaultId: string,
    position?: string,
  ) => Promise<{ success: boolean; prepared?: { transaction: string }; existingPosition?: string }>;
  confirmDeposit: (signature: string) => Promise<{ status: string }>;
  sign: (bytes: Uint8Array) => Promise<string>;
  save: (journal: GiftActivationJournal) => void;
  phase: (phase: GiftActivationPhase) => void;
  wait: () => Promise<void>;
};
export class GiftActivationError extends Error {
  constructor(public readonly kind: "pending" | "claim" | "deposit" | "uncertain") {
    super(kind);
  }
}
export const giftAmountText = (micro: string) =>
  (Number(micro) / 1e6).toFixed(6).replace(/\.?0+$/, "");

/** First explicit action: receive the gift and wait for its confirmed arrival. Never prepares the vault deposit. */
export async function claimGift(journal: GiftActivationJournal, services: GiftActivationServices) {
  const save = () => services.save({ ...journal });
  if (journal.claimConfirmed) return journal;
  services.phase("claim");
  if (!journal.claimSignature) {
    const prepared = await services.prepareClaim().catch(() => {
      throw new GiftActivationError("claim");
    });
    if (prepared.vaultId !== journal.vaultId || prepared.amountMicro !== journal.amountMicro)
      throw new GiftActivationError("claim");
    // Persist the expected treasury-payer signature before asking the wallet; re-entry only checks it.
    journal.claimSignature = prepared.signature;
    save();
    try {
      await services.sign(Uint8Array.from(prepared.transaction));
    } catch {
      /* Confirm the expected signature even if the wallet response was lost. */
    }
  }
  let confirmed = false;
  for (let i = 0; i < 40; i++) {
    const result = await services
      .confirmClaim(journal.claimSignature)
      .catch(() => ({ state: "pending" }));
    if (result.state === "confirmed") {
      confirmed = true;
      break;
    }
    if (result.state === "failed" || result.state === "expired" || result.state === "released") {
      delete journal.claimSignature;
      save();
      throw new GiftActivationError("claim");
    }
    if (result.state === "review") throw new GiftActivationError("pending");
    await services.wait();
  }
  if (!confirmed) throw new GiftActivationError("pending");
  journal.claimConfirmed = true;
  save();
  return journal;
}

/** Second explicit action: open the vault only after the claim was confirmed. */
export async function activateGift(
  journal: GiftActivationJournal,
  services: GiftActivationServices,
) {
  if (!journal.claimConfirmed) throw new GiftActivationError("claim");
  services.phase("deposit");
  const save = () => services.save({ ...journal });
  if (!journal.depositConfirmed) {
    if (!journal.depositSignature) {
      if (journal.depositAttempted) throw new GiftActivationError("uncertain");
      const amount = giftAmountText(journal.amountMicro);
      let prepared = await services.prepareDeposit(amount, journal.vaultId);
      if (!prepared.success && prepared.existingPosition && journal.recoveredClaim)
        throw new GiftActivationError("uncertain");
      if (!prepared.success && prepared.existingPosition)
        prepared = await services.prepareDeposit(
          amount,
          journal.vaultId,
          prepared.existingPosition,
        );
      if (!prepared.success || !prepared.prepared) throw new GiftActivationError("deposit");
      journal.depositAttempted = true;
      save();
      try {
        journal.depositSignature = await services.sign(
          Uint8Array.from(atob(prepared.prepared.transaction), (c) => c.charCodeAt(0)),
        );
      } catch {
        throw new GiftActivationError("uncertain");
      }
      save();
    }
    let confirmed = false;
    for (let i = 0; i < 40; i++) {
      const result = await services
        .confirmDeposit(journal.depositSignature)
        .catch(() => ({ status: "pending" }));
      if (result.status === "confirmed" || result.status === "finalized") {
        confirmed = true;
        break;
      }
      if (result.status === "failed") {
        delete journal.depositSignature;
        delete journal.depositAttempted;
        save();
        throw new GiftActivationError("deposit");
      }
      await services.wait();
    }
    if (!confirmed) throw new GiftActivationError("pending");
    journal.depositConfirmed = true;
    save();
  }
  services.phase("done");
  return journal;
}
