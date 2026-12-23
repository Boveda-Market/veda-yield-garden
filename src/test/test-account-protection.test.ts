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

describe("test account operates like a normal account", () => {
  it("keeps real signing, purchases and Autopilot authorization for the test account", () => {
    const original = account();
    expect(protectTestAccountSession(original)).toBe(original);
  });
  it("leaves every other account and signed-out sessions untouched", () => {
    const normal = account("other@gmail.com"); expect(protectTestAccountSession(normal)).toBe(normal);
    expect(protectTestAccountSession(null)).toBeNull();
  });
});
