import { beforeEach, describe, expect, it } from "vitest";
import { saveVaultTourReturn, takeVaultTourReturn, VAULT_TOUR_RETURN_KEY } from "@/lib/vault-tour-return";
beforeEach(() => sessionStorage.clear());
describe("Bitcoin APR article return", () => {
  it("restores Bitcoin station zero once on the original screen", () => {
    saveVaultTourReturn("/app", sessionStorage, 1000);
    expect(JSON.parse(sessionStorage.getItem(VAULT_TOUR_RETURN_KEY) ?? "{}")).toMatchObject({ vault: "btc", step: 0 });
    expect(takeVaultTourReturn("/wallet", sessionStorage, 1001)).toBe(false);
    expect(takeVaultTourReturn("/app", sessionStorage, 1001)).toBe(true);
    expect(takeVaultTourReturn("/app", sessionStorage, 1002)).toBe(false);
  });
  it("expires after 30 minutes", () => {
    saveVaultTourReturn("/app", sessionStorage, 1000);
    expect(takeVaultTourReturn("/app", sessionStorage, 1000 + 30 * 60_000)).toBe(false);
  });
  it("rejects unsupported screens and corrupt or future drafts", () => {
    saveVaultTourReturn("/admin");
    expect(sessionStorage.getItem(VAULT_TOUR_RETURN_KEY)).toBeNull();
    sessionStorage.setItem(VAULT_TOUR_RETURN_KEY, "invalid");
    expect(takeVaultTourReturn("/app")).toBe(false);
    saveVaultTourReturn("/app", sessionStorage, 2000);
    expect(takeVaultTourReturn("/app", sessionStorage, 1000)).toBe(false);
  });
});