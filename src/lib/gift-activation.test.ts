import { describe, expect, it, vi } from "vitest";
import {
  activateGift,
  claimGift,
  type GiftActivationJournal,
  type GiftActivationServices,
} from "./gift-activation";

function setup(
  journal: GiftActivationJournal = { wallet: "friend", vaultId: "btc", amountMicro: "10000000" },
) {
  const services = {
    prepareClaim: vi.fn().mockResolvedValue({
      transaction: [1],
      signature: "claim-signature",
      vaultId: "btc",
      amountMicro: "10000000",
    }),
    confirmClaim: vi.fn().mockResolvedValue({ state: "confirmed" }),
    prepareDeposit: vi
      .fn()
      .mockResolvedValue({ success: true, prepared: { transaction: btoa("deposit") } }),
    confirmDeposit: vi.fn().mockResolvedValue({ status: "confirmed" }),
    sign: vi.fn().mockResolvedValue("deposit-signature"),
    save: vi.fn(),
    phase: vi.fn(),
    wait: vi.fn().mockResolvedValue(undefined),
  } satisfies GiftActivationServices;
  return { journal, services };
}

describe("two-step gift claim and vault activation", () => {
  it("does not add a recovered gift to an already open vault without a saved receipt", async () => {
    const { journal, services } = setup({ wallet: "friend", vaultId: "btc", amountMicro: "10000000", claimConfirmed: true, recoveredClaim: true });
    services.prepareDeposit.mockImplementation(async () => ({ success: false, existingPosition: "already-open" }));
    await expect(activateGift(journal, services)).rejects.toMatchObject({ kind: "uncertain" });
    expect(services.prepareDeposit).toHaveBeenCalledTimes(1);
    expect(services.sign).not.toHaveBeenCalled();
  });
  it("receives the $10 gift without preparing or signing the vault deposit", async () => {
    const { journal, services } = setup();
    const result = await claimGift(journal, services);
    expect(result.claimConfirmed).toBe(true);
    expect(services.phase).toHaveBeenCalledWith("claim");
    expect(services.sign).toHaveBeenCalledTimes(1);
    expect(services.prepareDeposit).not.toHaveBeenCalled();
    expect(services.confirmDeposit).not.toHaveBeenCalled();
  });
  it("opens the vault only when the second action runs after the confirmed claim", async () => {
    const { journal, services } = setup();
    const claimed = await claimGift(journal, services);
    const result = await activateGift(claimed, services);
    expect(services.prepareDeposit).toHaveBeenCalledWith("10", "btc");
    expect(services.sign).toHaveBeenCalledTimes(2);
    expect(services.phase).toHaveBeenCalledWith("deposit");
    expect(services.phase).toHaveBeenLastCalledWith("done");
    expect(result.depositConfirmed).toBe(true);
  });
  it("refuses to activate before the claim is confirmed", async () => {
    const { journal, services } = setup();
    await expect(activateGift(journal, services)).rejects.toMatchObject({ kind: "claim" });
    expect(services.prepareDeposit).not.toHaveBeenCalled();
  });
  it("never deposits while the claim remains pending", async () => {
    const { journal, services } = setup();
    services.confirmClaim.mockResolvedValue({ state: "pending" });
    await expect(claimGift(journal, services)).rejects.toMatchObject({ kind: "pending" });
    expect(services.prepareDeposit).not.toHaveBeenCalled();
  });
  it("checks the saved claim signature instead of sending it again", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimSignature: "old-claim",
    });
    await claimGift(journal, services);
    expect(services.prepareClaim).not.toHaveBeenCalled();
    expect(services.confirmClaim).toHaveBeenCalledWith("old-claim");
    expect(services.sign).not.toHaveBeenCalled();
  });
  it("checks a submitted deposit without signing a duplicate", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimConfirmed: true,
      depositSignature: "old-deposit",
    });
    await activateGift(journal, services);
    expect(services.prepareDeposit).not.toHaveBeenCalled();
    expect(services.sign).not.toHaveBeenCalled();
    expect(services.confirmDeposit).toHaveBeenCalledWith("old-deposit");
  });
  it("does not retry when a signed deposit response is uncertain", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimConfirmed: true,
      depositAttempted: true,
    });
    await expect(activateGift(journal, services)).rejects.toMatchObject({ kind: "uncertain" });
    expect(services.sign).not.toHaveBeenCalled();
    expect(services.prepareDeposit).not.toHaveBeenCalled();
  });
  it("leaves the gift in the recipient wallet if the normal simulation fails, without another activation charge", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimConfirmed: true,
    });
    services.prepareDeposit.mockResolvedValue({ success: false });
    await expect(activateGift(journal, services)).rejects.toMatchObject({ kind: "deposit" });
    expect(journal.claimConfirmed).toBe(true);
    expect(services.sign).not.toHaveBeenCalled();
    expect(services.phase).not.toHaveBeenCalledWith("done");
  });
  it("persists the expected claim signature before asking the wallet", async () => {
    const { journal, services } = setup();
    services.sign.mockImplementation(async () => {
      expect(services.save).toHaveBeenCalledWith(
        expect.objectContaining({ claimSignature: "claim-signature" }),
      );
      return "deposit-signature";
    });
    await claimGift(journal, services);
  });
  it("only retries a failed deposit after the chain explicitly reports failure", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimConfirmed: true,
    });
    services.confirmDeposit.mockResolvedValue({ status: "failed" });
    await expect(activateGift(journal, services)).rejects.toMatchObject({ kind: "deposit" });
    expect(journal.depositSignature).toBeUndefined();
    expect(journal.depositAttempted).toBeUndefined();
    expect(journal.claimConfirmed).toBe(true);
  });
  it("clears an obsolete claim only after the server verifies it was released", async () => {
    const { journal, services } = setup({
      wallet: "friend",
      vaultId: "btc",
      amountMicro: "10000000",
      claimSignature: "expired-claim",
    });
    services.confirmClaim.mockResolvedValueOnce({ state: "released" });
    await expect(claimGift(journal, services)).rejects.toMatchObject({ kind: "claim" });
    expect(journal.claimSignature).toBeUndefined();
    await claimGift(journal, services);
    expect(services.prepareClaim).toHaveBeenCalledTimes(1);
    expect(journal.claimConfirmed).toBe(true);
  });
});
