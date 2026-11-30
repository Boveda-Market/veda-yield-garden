import { defineTool } from "@lovable.dev/mcp-js";
import { VAULTS, vaultRank } from "@/lib/vaults";

export default defineTool({
  name: "list_vaults",
  title: "List vaults",
  description: "List the savings vaults Bóveda Market offers, with their pair, risk level and description.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const vaults = [...VAULTS].sort((a, b) => vaultRank(a.id) - vaultRank(b.id)).map((v) => ({
      id: v.id, name: v.name, pair: v.pair, risk: v.risk, description: v.blurb, note: v.note ?? null,
    }));
    return {
      content: [{ type: "text", text: vaults.map((v) => `${v.id}: ${v.name} (${v.pair}) — riesgo ${v.risk}`).join("\n") }],
      structuredContent: { vaults },
    };
  },
});
