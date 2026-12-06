import { describe, expect, it, vi } from "vitest";
import type { BovedaSession } from "@/hooks/use-boveda-session";
import { protectTestAccountSession } from "@/lib/test-account";

function account(email = "packratagent@gmail.com"): BovedaSession {
  return {
    ready: true, authenticated: true, userId: "privy-test", label: email,
    walletAddress: "5WbsuG4T4FrtwYDCB7YWTDxLj47yqAwAJD9o4Rk886nu", error: null,
    beginnerGuides: true, login: vi.fn(), logout: vi.fn(),
    signAndSend: vi.fn(), signOnly: vi.fn(), signAndSendAdmin: vi.fn(), signMessage: vi.fn(),
    buyUsdc: vi.fn(), buySol: vi.fn(), autopilot: { grant: vi.fn(), revoke: vi.fn() },
    security: { email, passkeyCount: 0, enrolledMfa: [], availableMfa: [], hasEmbeddedWallet: true,
      message: null, linkEmail: vi.fn(), updateEmail: vi.fn(), linkPasskey: vi.fn(), manageMfa: vi.fn() },
  };
}

describe("normal app with protected test-account operations", () => {
  it.each(["signAndSend", "signOnly", "signAndSendAdmin"] as const)("blocks %s without reaching the real wallet", async method => {
    const original = account();
    const protectedSession = protectTestAccountSession(original);
    const operation = protectedSession?.[method];
    expect(operation).toBeDefined();
    if (!operation) throw new Error("Missing operation guard");
    await expect(operation(new Uint8Array([1]))).rejects.toThrow("Cuenta de prueba");
    expect(original[method]).not.toHaveBeenCalled();
  });
  it("blocks message signing and new real Autopilot authorization", async () => {
    const original = account(); const guarded = protectTestAccountSession(original);
    await expect(guarded?.signMessage?.("authorize")).rejects.toThrow("Cuenta de prueba");
    await expect(guarded?.autopilot?.grant()).rejects.toThrow("Cuenta de prueba");
    expect(original.signMessage).not.toHaveBeenCalled();
    expect(original.autopilot?.grant).not.toHaveBeenCalled();
  });
  it("does not open real purchases for the test account", async () => {
    const original = account(); const guarded = protectTestAccountSession(original);
    await expect(guarded?.buyUsdc?.(20)).rejects.toThrow("Cuenta de prueba");
    await expect(guarded?.buySol?.("1")).rejects.toThrow("Cuenta de prueba");
    expect(original.buyUsdc).not.toHaveBeenCalled(); expect(original.buySol).not.toHaveBeenCalled();
  });
  it("keeps normal account identity, balance address, guides, logout and safe revocation", () => {
    const original = account(); const guarded = protectTestAccountSession(original);
    expect(guarded?.walletAddress).toBe(original.walletAddress);
    expect(guarded?.beginnerGuides).toBe(true);
    expect(guarded?.security).toBe(original.security);
    expect(guarded?.logout).toBe(original.logout);
    expect(guarded?.autopilot?.revoke).toBe(original.autopilot?.revoke);
  });
  it("leaves every other account and signed-out sessions untouched", () => {
    const normal = account("other@gmail.com"); expect(protectTestAccountSession(normal)).toBe(normal);
    const signedOut = { ...account(), authenticated: false }; expect(protectTestAccountSession(signedOut)).toBe(signedOut);
    expect(protectTestAccountSession(null)).toBeNull();
  });
});