import { giftQuoteBreakdown, parseGiftAmount, canCancelGift, type VaultGiftStatus } from "@/lib/vault-gifts";

/** Presentation-only samples: never authorization, claim codes, or financial records. */
export const GIFT_PREVIEW_MARKET_MICRO = 3_739_535n;
export const GIFT_MESSAGE_LIMIT = 140;
export const GIFT_OCCASIONS = ["start", "birthday", "bitcoin", "thanks"] as const;
export type GiftOccasion = (typeof GIFT_OCCASIONS)[number];
export type GiftDraft = { amount: string; vault: "btc" | "trump"; occasion: GiftOccasion; recipient: string; email: string; message: string };
export type GiftPreview = GiftDraft & { id: string; amountMicro: string; totalMicro: string; status: VaultGiftStatus };
export const initialGiftDraft = (): GiftDraft => ({ amount: "10", vault: "btc", occasion: "start", recipient: "", email: "", message: "" });

/** Display gate only, using the email from the Privy session; never authorizes money or private data access. */
export function canViewGiftPreview(session: { ready: boolean; authenticated: boolean; email: string | null | undefined }): boolean {
  return session.ready && session.authenticated && session.email?.trim().toLowerCase() === "locbassman@gmail.com";
}

export function previewGiftQuote(amount: string) {
  return giftQuoteBreakdown(parseGiftAmount(amount), GIFT_PREVIEW_MARKET_MICRO);
}

export function validGiftDraft(draft: GiftDraft): boolean {
  try { previewGiftQuote(draft.amount); } catch { return false; }
  return draft.message.length <= GIFT_MESSAGE_LIMIT && draft.recipient.length <= 60 &&
    (draft.email.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()));
}

export function createGiftPreview(draft: GiftDraft, id: string): GiftPreview {
  if (!validGiftDraft(draft)) throw new Error("Invalid gift draft");
  const quote = previewGiftQuote(draft.amount);
  return { ...draft, recipient: draft.recipient.trim(), email: draft.email.trim(), id, amountMicro: quote.amountMicro.toString(), totalMicro: quote.totalMicro.toString(), status: "pending" };
}

export function cancelGiftPreview(gift: GiftPreview): GiftPreview {
  return canCancelGift(gift.status) ? { ...gift, status: "cancelled" } : gift;
}