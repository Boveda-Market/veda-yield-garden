import { afterEach, describe, expect, it, vi } from "vitest";
import { agentMarketResponse, createMarketReader } from "@/lib/agent-market.server";
import { VAULTS } from "@/lib/vaults";
import { agentOpenApi } from "@/lib/agent-openapi";
import { agentDepositInput } from "@/lib/agent-access";

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
function mockMarketFetch(wrongPool = false) {
  const mock = vi.fn(async (input: string) => {
    const address = input.split("/").at(-1);
    return Response.json(input.includes("dexscreener") ? {
      pairs: [{ chainId: "solana", pairAddress: wrongPool ? "wrong" : address, baseToken: { symbol: "cbBTC" }, quoteToken: { symbol: "USDC" }, priceUsd: "100", volume: { h24: 2000 }, liquidity: { usd: 999999 } }],
    } : { address: wrongPool ? "wrong" : address, tvl: 10000, fees: { "24h": 10 } });
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}
describe("public agent market rules", () => {
  it("annualizes verified 24h fees as simple APR, never illustrative catalog APY", async () => {
    mockMarketFetch();
    const catalog = await createMarketReader()();
    expect(catalog.vaults).toHaveLength(6);
    for (const vault of catalog.vaults) {
      expect(vault.estimated_apr_percent).toBe(36.5);
      expect(vault.liquidity_usd).toBe(10000);
      expect(vault.volume_24h_usd).toBe(2000);
      expect(vault.price_usd).toBe(100);
      expect(vault.pool_address).toBe(VAULTS.find((v) => v.id === vault.id)?.pool);
      expect(vault).not.toHaveProperty("apy");
      expect(vault.data_status).toBe("available");
    }
  });
  it("rejects mismatched pool data rather than inventing a zero or rate", async () => {
    mockMarketFetch(true);
    const catalog = await createMarketReader()();
    for (const vault of catalog.vaults) {
      expect(vault.estimated_apr_percent).toBeNull();
      expect(vault.liquidity_usd).toBeNull();
      expect(vault.price_usd).toBeNull();
      expect(vault.data_status).toBe("unavailable");
    }
  });
  it("deduplicates simultaneous refreshes and caches for 60 seconds", async () => {
    vi.useFakeTimers();
    const fetch = mockMarketFetch();
    const read = createMarketReader();
    const [a, b] = await Promise.all([read(), read()]);
    expect(a).toBe(b);
    expect(fetch).toHaveBeenCalledTimes(12);
    vi.advanceTimersByTime(59999);
    expect(await read()).toBe(a);
    expect(fetch).toHaveBeenCalledTimes(12);
    vi.advanceTimersByTime(1);
    await read();
    expect(fetch).toHaveBeenCalledTimes(24);
  });
  it("keeps unavailable upstream observations null with no failure details", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("private-looking failure")));
    const catalog = await createMarketReader()();
    expect(catalog.vaults.every((v) => v.data_status === "unavailable")).toBe(true);
    expect(JSON.stringify(catalog)).not.toContain("private-looking");
  });
  it("rejects unsupported, repeated and unknown query parameters without fetching", async () => {
    const fetch = mockMarketFetch();
    for (const query of ["vault_id=other", "wallet=anything", "vault_id=btc&vault_id=met", "vault_id=btc&slippage=9"]) {
      expect((await agentMarketResponse(new Request(`https://bovedamarket.app/api/public/agent/vaults?${query}`))).status).toBe(400);
    }
    expect(fetch).not.toHaveBeenCalled();
  });
  it("publishes reads as public but requires a Privy session for composition", () => {
    expect(agentOpenApi.security).toEqual([]);
    expect(agentOpenApi.paths["/api/public/agent/compose"].post.security).toEqual([{ PrivySession: [] }]);
    expect(agentOpenApi.components.schemas.PreparedDeposit.properties.sent).toEqual({ const: false });
    expect(agentOpenApi.components.schemas.PreparedDeposit.properties.walletSignatureRequired).toEqual({ const: true });
  });
  it("retains composition amount bounds and rejects agent-selected slippage", () => {
    const base = { wallet: "So11111111111111111111111111111111111111112", vaultId: "btc" };
    expect(agentDepositInput.safeParse({ ...base, amount: "0.50" }).success).toBe(true);
    expect(agentDepositInput.safeParse({ ...base, amount: "5000" }).success).toBe(true);
    expect(agentDepositInput.safeParse({ ...base, amount: "0.49" }).success).toBe(false);
    expect(agentDepositInput.safeParse({ ...base, amount: "5000.01" }).success).toBe(false);
    expect(agentDepositInput.safeParse({ ...base, amount: "20", slippage: 1.5 }).success).toBe(false);
  });
});