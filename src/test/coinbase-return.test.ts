import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COINBASE_RETURN_KEY, consumeCoinbaseReturn, navigateToCoinbase, redirectCoinbaseReturn } from "@/lib/coinbase-navigation";
import { peekSessionPendingDeposit, savePendingDeposit, saveResumeDeposit, clearResumeDeposit } from "@/lib/resume-deposit";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("Coinbase always returns to Billetera", () => {
  it("replaces the cached Vaults page with Billetera instead of reloading its old quote", () => {
    const replace = vi.fn(), assign = vi.fn(), reload = vi.fn();
    let onShow: ((event: { persisted: boolean }) => void) | undefined;
    vi.stubGlobal("window", { location: { replace, assign, reload }, addEventListener: (_kind: string, listener: typeof onShow) => { onShow = listener; } });
    navigateToCoinbase("https://pay.coinbase.com/buy");
    expect(assign).toHaveBeenCalledWith("https://pay.coinbase.com/buy");
    expect(onShow).toBeDefined();
    onShow?.({ persisted: false });
    expect(replace).not.toHaveBeenCalled();
    onShow?.({ persisted: true });
    expect(replace).toHaveBeenCalledWith("/wallet");
    expect(reload).not.toHaveBeenCalled();
  });
  it("redirects a full-page Back return without consuming the wallet guard", () => {
    sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now()));
    const replace = vi.fn();
    expect(redirectCoinbaseReturn({ pathname: "/app", replace }, "")).toBe(true);
    expect(replace).toHaveBeenCalledWith("/wallet");
    expect(consumeCoinbaseReturn("")).toBe(true);
    expect(consumeCoinbaseReturn("")).toBe(false);
  });
  it("redirects a Coinbase referrer even when storage is missing", () => {
    const replace = vi.fn();
    expect(redirectCoinbaseReturn({ pathname: "/app", replace }, "https://pay.coinbase.com/buy")).toBe(true);
    expect(replace).toHaveBeenCalledWith("/wallet");
  });
  it("does not loop on Billetera or redirect ordinary navigation", () => {
    const replace = vi.fn();
    expect(redirectCoinbaseReturn({ pathname: "/app", replace }, "")).toBe(false);
    sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now()));
    expect(redirectCoinbaseReturn({ pathname: "/wallet", replace }, "")).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
  it("ignores an expired handoff", () => {
    sessionStorage.setItem(COINBASE_RETURN_KEY, String(Date.now() - 31 * 60_000));
    expect(redirectCoinbaseReturn({ pathname: "/app", replace: vi.fn() }, "")).toBe(false);
  });
  it("keeps Vaults from reopening the first quote while Coinbase funding is pending", () => {
    savePendingDeposit({ vaultId: "btc", amount: "5" });
    saveResumeDeposit({ vaultId: "btc", amount: "5", baseline: "0" });
    expect(peekSessionPendingDeposit(true, "wallet")).toBeNull();
    clearResumeDeposit();
    expect(peekSessionPendingDeposit(true, "wallet")?.amount).toBe("5");
  });
});