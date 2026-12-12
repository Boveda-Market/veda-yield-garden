import { describe, expect, it } from "vitest";
import { staleGiftCancellation } from "@/lib/vault-gifts";

describe("gift cancellation retry", () => {
  it("lets the sender retry once the earlier refund attempt expired", () => {
    expect(staleGiftCancellation("expired", 0)).toBe(true);
  });
  it("lets the sender retry when the earlier refund attempt failed", () => {
    expect(staleGiftCancellation("failed", 0)).toBe(true);
  });
  it("never rebuilds a refund while the earlier attempt can still land", () => {
    expect(staleGiftCancellation("pending", 10 * 60_000)).toBe(false);
  });
  it("never reopens a refund that already landed", () => {
    expect(staleGiftCancellation("confirmed", 10 * 60_000)).toBe(false);
  });
  it("frees an attempt that never got prepared after 3 minutes", () => {
    expect(staleGiftCancellation(null, 2 * 60_000)).toBe(false);
    expect(staleGiftCancellation(null, 3 * 60_000)).toBe(true);
  });
});
