import { describe, expect, it } from "vitest";
import { canViewGiftPreview, cancelGiftPreview, createGiftPreview, initialGiftDraft, previewGiftQuote, validGiftDraft } from "@/lib/vault-gift-preview";

describe("private gift preparation", () => {
  it("shows the interface only to the designated signed-in administrator", () => {
    expect(canViewGiftPreview({ ready: true, authenticated: true, email: "locbassman@gmail.com" })).toBe(true);
    expect(canViewGiftPreview({ ready: true, authenticated: true, email: "other@example.com" })).toBe(false);
    expect(canViewGiftPreview({ ready: true, authenticated: false, email: "locbassman@gmail.com" })).toBe(false);
    expect(canViewGiftPreview({ ready: false, authenticated: true, email: "locbassman@gmail.com" })).toBe(false);
    expect(canViewGiftPreview({ ready: true, authenticated: true, email: null })).toBe(false);
  });
  it("accepts a $5 gift and rejects an amount below the approved minimum", () => {
    expect(previewGiftQuote("5").amountMicro).toBe(5_000_000n);
    expect(validGiftDraft({ ...initialGiftDraft(), amount: "4.99" })).toBe(false);
  });
  it("includes the sample reserve but never the $5 or $2 activation charge", () => {
    const quote = previewGiftQuote("10");
    expect(quote.activationFeeMicro).toBe(0n);
    expect(quote.reserveChargeMicro).toBe(3_936_512n);
    expect(quote.totalMicro).toBe(13_936_512n);
  });
  it("allows an optional email and rejects malformed email", () => {
    expect(validGiftDraft(initialGiftDraft())).toBe(true);
    expect(validGiftDraft({ ...initialGiftDraft(), email: "friend@example.com" })).toBe(true);
    expect(validGiftDraft({ ...initialGiftDraft(), email: "friend" })).toBe(false);
  });
  it("limits the dedication to 140 characters", () => {
    expect(validGiftDraft({ ...initialGiftDraft(), message: "a".repeat(140) })).toBe(true);
    expect(validGiftDraft({ ...initialGiftDraft(), message: "a".repeat(141) })).toBe(false);
  });
  it("preserves the recipient, vault and amount in an in-memory example", () => {
    const draft = { ...initialGiftDraft(), vault: "trump" as const, recipient: " Ana ", message: "¡Feliz cumpleaños!", amount: "25" };
    const example = createGiftPreview(draft, "example-1");
    expect(example.recipient).toBe("Ana");
    expect(example.vault).toBe("trump");
    expect(example.message).toBe("¡Feliz cumpleaños!");
    expect(example.amountMicro).toBe("25000000");
    expect(example.totalMicro).toBe("28936512");
  });
  it("cancels pending examples but never changes a claimed gift", () => {
    const example = createGiftPreview(initialGiftDraft(), "example-1");
    expect(cancelGiftPreview(example).status).toBe("cancelled");
    const claimed = { ...example, status: "claimed" as const };
    expect(cancelGiftPreview(claimed)).toBe(claimed);
  });
});