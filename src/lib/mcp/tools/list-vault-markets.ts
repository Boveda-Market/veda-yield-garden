import { defineTool } from "@lovable.dev/mcp-js";
import { readAgentMarkets } from "@/lib/agent-market.server";

export default defineTool({
  name: "list_vault_markets",
  title: "Compare public vault markets",
  description: "Compare current exact-pool market liquidity, volume and estimated simple APR for all vaults. Public data only; null means unavailable, never a guaranteed yield or account balance.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async () => {
    const catalog = await readAgentMarkets();
    return { content: [{ type: "text", text: JSON.stringify(catalog) }], structuredContent: catalog };
  },
});