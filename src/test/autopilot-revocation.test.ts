import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readAutopilotPermission } from "@/lib/autopilot.server";
import { AUTOPILOT_SIGNER_ID } from "@/lib/autopilot";

afterEach(() => vi.unstubAllGlobals());
describe("verified signer removal", () => {
  it("accepts only a successful read with no Autopilot signer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ additional_signers: [] }))));
    await expect(readAutopilotPermission("test-wallet", "test-secret")).resolves.toEqual({ granted: false, present: false });
  });
  it("recognizes the signer even when its policy is different", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ additional_signers: [{ signer_id: AUTOPILOT_SIGNER_ID }] }))));
    await expect(readAutopilotPermission("test-wallet", "test-secret")).resolves.toEqual({ granted: false, present: true });
  });
  it("never interprets provider errors as permission removal", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })));
    await expect(readAutopilotPermission("test-wallet", "test-secret")).rejects.toThrow();
  });
  it("never interprets malformed responses as permission removal", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
    await expect(readAutopilotPermission("test-wallet", "test-secret")).rejects.toThrow();
  });
});

const mocks = vi.hoisted(() => ({ owner: vi.fn(), upsert: vi.fn(), before: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler(fn: unknown) { return fn; } }) }));
vi.mock("@/lib/privy-auth.middleware", () => ({ requirePrivyAuth: {} }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: () => ({ upsert: mocks.upsert }) } }));
vi.mock("@/lib/autopilot.server", async (original) => ({ ...await original<typeof import("@/lib/autopilot.server")>(), embeddedWalletId: mocks.owner }));
import { disableAutopilot } from "@/lib/autopilot.functions";

describe("owner-only enrollment pause", () => {
  beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("PRIVY_APP_SECRET", "test-only"); mocks.owner.mockResolvedValue("owned-id"); mocks.upsert.mockResolvedValue({ error: null }); });
  afterEach(() => vi.unstubAllEnvs());
  const invoke = () => (disableAutopilot as unknown as (args: { data: { wallet: string }; context: { privyUserId: string } }) => Promise<unknown>)({ data: { wallet: "connected-wallet" }, context: { privyUserId: "did:privy:owner" } });
  it("verifies ownership before persisting a disabled enrollment", async () => {
    await invoke();
    expect(mocks.owner).toHaveBeenCalledWith("did:privy:owner", "connected-wallet", "test-only");
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ wallet: "connected-wallet", privy_user_id: "did:privy:owner", wallet_id: "owned-id", enabled: false }), { onConflict: "wallet" });
  });
  it("refuses another wallet without writing", async () => {
    mocks.owner.mockResolvedValue(null);
    await expect(invoke()).rejects.toThrow();
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it("does not report pause success after a failed write", async () => {
    mocks.upsert.mockResolvedValue({ error: { message: "failure" } });
    await expect(invoke()).rejects.toThrow();
  });
});