import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requirePrivyAuth } from "@/lib/privy-auth.middleware";
import { confirmVaultGiftInput, createVaultGiftInput, vaultGiftIdInput, vaultGiftQuoteInput } from "@/lib/vault-gifts";

const unavailable = (action: string) => new Error(`No se pudo ${action}. No se movió dinero. Inténtalo de nuevo.`);

export const quoteVaultGift = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => vaultGiftQuoteInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      await (await import("@/lib/gift-admin.server")).assertGiftAdmin(context.privyUserId);
      const { quoteGift } = await import("@/lib/vault-gifts.server");
      return await quoteGift(data.vault, data.amount);
    } catch { throw unavailable("cotizar el regalo"); }
  });

export const createVaultGift = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => createVaultGiftInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      await (await import("@/lib/gift-admin.server")).assertGiftAdmin(context.privyUserId);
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
      await (await import("@/lib/gift-admin.server")).assertGiftAdmin(context.privyUserId);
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
      await (await import("@/lib/gift-admin.server")).assertGiftAdmin(context.privyUserId);
      const { prepareGiftCancellation } = await import("@/lib/vault-gifts.server");
      return await prepareGiftCancellation(context.privyUserId, data.id);
    } catch { throw unavailable("preparar la cancelación"); }
  });

export const confirmVaultGiftCancellation = createServerFn({ method: "POST" })
  .middleware([requirePrivyAuth])
  .inputValidator((input: unknown) => confirmVaultGiftInput.parse(input))
  .handler(async ({ data, context }) => {
    const { confirmGiftCancellation } = await import("@/lib/vault-gifts.server");
    return confirmGiftCancellation(context.privyUserId, data.id, data.signature);
  });
