import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { confirmVaultGiftClaimInput, prepareVaultGiftClaimInput, vaultGiftTokenInput, confirmVaultGiftInput, createVaultGiftInput, vaultGiftIdInput, vaultGiftQuoteInput } from "@/lib/vault-gifts";

const unavailable = (action: string) => new Error(`No se pudo ${action}. No se movió dinero. Inténtalo de nuevo.`);

export const quoteVaultGift = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => vaultGiftQuoteInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { quoteGift } = await import("@/lib/vault-gifts.server");
      return await quoteGift(context.privyUserId, data.vault, data.amount);
    } catch { throw unavailable("cotizar el regalo"); }
  });

export const createVaultGift = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => createVaultGiftInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { createGift } = await import("@/lib/vault-gifts.server");
      return await createGift(context.privyUserId, data);
    } catch { throw unavailable("crear el regalo"); }
  });

export const listVaultGifts = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => z.object({}).strict().parse(input))
  .handler(async ({ context }) => {
    const { listGifts } = await import("@/lib/vault-gifts.server");
    return listGifts(context.privyUserId);
  });

export const prepareVaultGiftFunding = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => vaultGiftIdInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { prepareGiftFunding } = await import("@/lib/vault-gifts.server");
      return await prepareGiftFunding(context.privyUserId, data.id);
    } catch { throw unavailable("preparar el regalo"); }
  });

export const confirmVaultGiftFunding = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => confirmVaultGiftInput.parse(input))
  .handler(async ({ data, context }) => {
    const { confirmGiftFunding } = await import("@/lib/vault-gifts.server");
    return confirmGiftFunding(context.privyUserId, data.id, data.signature);
  });

export const prepareVaultGiftCancellation = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => vaultGiftIdInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { prepareGiftCancellation } = await import("@/lib/vault-gifts.server");
      return await prepareGiftCancellation(context.privyUserId, data.id);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.error(`[gift-cancel] prepare failed: ${reason}`);
      if (reason === "cancellation in progress") throw new Error("Tu cancelación anterior todavía se está procesando. Espera un minuto e inténtalo de nuevo. No se movió dinero.");
      throw unavailable("preparar la cancelación");
    }
  });

export const confirmVaultGiftCancellation = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => confirmVaultGiftInput.parse(input))
  .handler(async ({ data, context }) => {
    const { confirmGiftCancellation } = await import("@/lib/vault-gifts.server");
    return confirmGiftCancellation(context.privyUserId, data.id, data.signature);
  });

/** Public: the 256-bit link secret is the only key, and the reply never carries wallets, signatures or account ids. */
export const getVaultGiftByToken = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => vaultGiftTokenInput.parse(input))
  .handler(async ({ data }) => {
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { publicGift } = await import("@/lib/vault-gifts.server");
    return publicGift(data.token, null);
  });

export const prepareVaultGiftClaim = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => prepareVaultGiftClaimInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { prepareGiftClaim } = await import("@/lib/vault-gifts.server");
      return await prepareGiftClaim(context.privyUserId, data.token, data.wallet);
    } catch (cause) { console.error("[gift-claim] prepare failed:", cause instanceof Error ? cause.message : "unknown"); throw unavailable("preparar el reclamo"); }
  });

export const resumeVaultGiftClaim = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => prepareVaultGiftClaimInput.parse(input))
  .handler(async ({ data, context }) => {
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "private, no-store");
    const { resumeGiftClaim } = await import("@/lib/vault-gifts.server");
    return resumeGiftClaim(context.privyUserId, data.token, data.wallet);
  });

export const confirmVaultGiftClaim = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => confirmVaultGiftClaimInput.parse(input))
  .handler(async ({ data, context }) => {
    const { confirmGiftClaim } = await import("@/lib/vault-gifts.server");
    return confirmGiftClaim(context.privyUserId, data.token, data.signature);
  });
