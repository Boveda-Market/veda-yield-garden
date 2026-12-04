import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { readAgentMarkets } from "@/lib/agent-market.server";

export default defineTool({
  name: "get_vault_stats",
  title: "Get vault market statistics",
  description: "Get exact-pool public market statistics and estimated simple APR for one vault. Missing data is null. Not APY, a quote, a yield promise or account balance.",
  inputSchema: { vault_id: z.string().max(20).describe("Vault id from list_vaults, e.g. btc.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ vault_id }) => {
    if (!["btc", "trump", "gta6", "dcty", "sol", "met"].includes(vault_id)) throw new ToolError("Unknown vault id; call list_vaults first.");
    const catalog = await readAgentMarkets();
    const stats = catalog.vaults.find((v) => v.id === vault_id);
    if (!stats) throw new ToolError("Unknown vault id; call list_vaults first.");
    return {
      content: [{ type: "text", text: JSON.stringify({ stats, fetched_at: catalog.fetched_at, methodology: catalog.methodology }) }],
      structuredContent: { stats, fetched_at: catalog.fetched_at, methodology: catalog.methodology },
    };
  },
});
