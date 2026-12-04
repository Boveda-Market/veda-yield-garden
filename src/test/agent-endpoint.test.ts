import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ verify: vi.fn(), owner: vi.fn(), simulate: vi.fn() }));
vi.mock("@/lib/account-profile.server", () => ({ verifiedPrivyId: mocks.verify }));
vi.mock("@/lib/trade-guard.server", () => ({ assertTradingWallet: mocks.owner }));
vi.mock("@/lib/deposit-simulation.server", () => ({ simulateDeposit: mocks.simulate }));
import { composeAgentDeposit } from "@/lib/agent-access.server";
const wallet = "So11111111111111111111111111111111111111112";
const req = (body: unknown, token = "test-access-token-not-a-real-session") => new Request("https://bovedamarket.app/api/public/agent/compose", {
  method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body),
});
let id = 0;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("HELIUS_API_KEY", "test-key-unused");
  mocks.verify.mockResolvedValue(`did:privy:test-${++id}`);
  mocks.owner.mockResolvedValue(undefined);
  mocks.simulate.mockResolvedValue({ success: true, gross: "20", fee: "0", net: "20", prepared: { transaction: "test-unsigned-by-owner", lastValidBlockHeight: 100, position: wallet } });
});
describe("agent HTTP security", () => {
  it("rejects missing authentication before invoking any privileged read", async () => {
    expect((await composeAgentDeposit(req({}, ""))).status).toBe(401);
    expect(mocks.verify).not.toHaveBeenCalled(); expect(mocks.simulate).not.toHaveBeenCalled();
  });
  it("rejects invalid sessions without consulting wallet balances", async () => {
    mocks.verify.mockRejectedValue(new Error("invalid JWT"));
    expect((await composeAgentDeposit(req({ wallet, vaultId: "btc", amount: "20" }))).status).toBe(401);
    expect(mocks.owner).not.toHaveBeenCalled(); expect(mocks.simulate).not.toHaveBeenCalled();
  });
  it("refuses another owner's wallet before simulation", async () => {
    mocks.owner.mockRejectedValue(new Error("not owner"));
    expect((await composeAgentDeposit(req({ wallet, vaultId: "btc", amount: "20" }))).status).toBe(403);
    expect(mocks.simulate).not.toHaveBeenCalled();
  });
  it("rejects private keys and manual slippage overrides", async () => {
    expect((await composeAgentDeposit(req({ wallet, vaultId: "btc", amount: "20", privateKey: "never", slippage: 99 }))).status).toBe(400);
    expect(mocks.owner).not.toHaveBeenCalled(); expect(mocks.simulate).not.toHaveBeenCalled();
  });
  it("returns a prepared deposit for a verified owner without signing or sending", async () => {
    const response = await composeAgentDeposit(req({ wallet, vaultId: "btc", amount: "20" }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toMatchObject({ wallet, amountUsd: "20", walletSignatureRequired: true, sent: false, slippage: "automatic", lastValidBlockHeight: 100 });
    expect(mocks.simulate).toHaveBeenCalledWith("test-key-unused", { wallet, vaultId: "btc", amount: "20" }, { preparePilot: true });
  });
  it("sanitizes provider failures", async () => {
    mocks.simulate.mockRejectedValue(new Error("private provider URL"));
    const response = await composeAgentDeposit(req({ wallet, vaultId: "btc", amount: "20" }));
    expect(response.status).toBe(503); expect(await response.json()).toEqual({ error: "temporarily_unavailable" });
  });
});