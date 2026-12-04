import { afterEach, describe, expect, it, vi } from "vitest";

// JS distributable imported dynamically; no Agent Kit wallet dependencies enter the app.
const adapterPath = "../../public/agents/boveda-agent-kit.mjs";
afterEach(() => vi.unstubAllGlobals());
describe("Agent Kit public read adapter", () => {
  it("reads the public fixed host without inspecting or signing with the agent wallet", async () => {
    const { bovedaMarketsAction } = await import(adapterPath);
    const fetch = vi.fn().mockResolvedValue(Response.json({ version: 1, vaults: [{ id: "btc", estimated_apr_percent: null }] }));
    vi.stubGlobal("fetch", fetch);
    const agent = new Proxy({}, { get: () => { throw new Error("wallet access forbidden"); } });
    const result = await bovedaMarketsAction.handler(agent, { vault_id: "btc" });
    expect(result.vaults[0].estimated_apr_percent).toBeNull();
    expect(String(fetch.mock.calls[0]?.[0])).toBe("https://bovedamarket.app/api/public/agent/vaults?vault_id=btc");
    expect(fetch.mock.calls[0]?.[1]).not.toHaveProperty("headers");
  });
  it("rejects private keys, arbitrary hosts and slippage before making any request", async () => {
    const { readBovedaMarkets } = await import(adapterPath);
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    for (const input of [{ privateKey: "no" }, { url: "https://other.example" }, { slippage: 5 }]) {
      await expect(readBovedaMarkets(input)).rejects.toThrow();
    }
    expect(fetch).not.toHaveBeenCalled();
  });
});