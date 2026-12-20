import { isPilotVault } from "@/lib/solana-data";

/** Vaults a gift card can open, in the order the sender sees them. */
export const GIFT_VAULT_IDS = ["btc", "trump", "nvda"] as const;
export type GiftVaultId = (typeof GIFT_VAULT_IDS)[number];
export const isGiftVaultId = (id: string): id is GiftVaultId => (GIFT_VAULT_IDS as readonly string[]).includes(id);
export const giftVaultId = (id: string | null | undefined): GiftVaultId => (id && isGiftVaultId(id) ? id : "btc");

/** Spanish keys; every one has an English twin in src/i18n/en. */
export const GIFT_VAULT_COPY: Record<GiftVaultId, { name: string; theName: string; forYou: string; start: string }> = {
  btc: { name: "Bóveda Bitcoin", theName: "la Bóveda Bitcoin", forYou: "Para tu reserva de Bitcoin", start: "Un comienzo en Bitcoin." },
  trump: { name: "Bóveda TRUMP", theName: "la Bóveda TRUMP", forYou: "Para tu Bóveda TRUMP", start: "Un comienzo en TRUMP." },
  nvda: { name: "Bóveda NVIDIA", theName: "la Bóveda NVIDIA", forYou: "Para tu Bóveda NVIDIA", start: "Un comienzo en NVIDIA." },
};
export const giftVaultCopy = (id: string | null | undefined) => GIFT_VAULT_COPY[giftVaultId(id)];

/** Owner rule: a pilot vault can be sent as a gift only by an operator account; public vaults by anyone. */
export const canSendGiftVault = (vaultId: string, operatorSender: boolean) => operatorSender || !isPilotVault(vaultId);
export const giftVaultsFor = (operatorSender: boolean) => GIFT_VAULT_IDS.filter((id) => canSendGiftVault(id, operatorSender));

/** Only a gift whose arrival was confirmed opens its vault for the recipient; pending, cancelled or under-review gifts never do. */
export const giftOpensVault = (status: string) => status === "claimed";
