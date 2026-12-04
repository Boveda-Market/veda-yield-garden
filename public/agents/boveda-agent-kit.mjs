import { z } from "zod";

// Solana Agent Kit v2 Action/Plugin shape. Independent, read-only integration.
// Install this alongside solana-agent-kit and its compatible zod version.
const inputSchema = z.object({ vault_id: z.enum(["btc", "trump", "gta6", "dcty", "sol", "met"]).optional() }).strict();
export async function readBovedaMarkets(input = {}) {
  const parsed = inputSchema.parse(input);
  const url = new URL("https://bovedamarket.app/api/public/agent/vaults");
  if (parsed.vault_id) url.searchParams.set("vault_id", parsed.vault_id);
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Bóveda public market data is unavailable.");
  const catalog = await response.json();
  if (catalog.version !== 1 || !Array.isArray(catalog.vaults)) throw new Error("Unsupported Bóveda catalog.");
  return catalog;
}

export const bovedaMarketsAction = {
  name: "BOVEDA_PUBLIC_MARKETS",
  similes: ["compare Bóveda vaults", "read Bóveda APR", "Bóveda public liquidity"],
  description: "Read Bóveda public market data. Estimated simple APR is not APY, guaranteed return or personal yield. Null means unavailable. Never signs, sends or accesses the agent wallet.",
  examples: [[{ input: { vault_id: "btc" }, output: { version: 1, vaults: [] }, explanation: "Response shape only; no illustrative financial values. Query live data for observations." }]],
  schema: inputSchema,
  handler: async (_agent, input) => readBovedaMarkets(input),
};

export default {
  name: "boveda-public-markets",
  methods: { readBovedaMarkets },
  actions: [bovedaMarketsAction],
  initialize(_agent) {},
};