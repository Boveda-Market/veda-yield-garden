import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { VAULTS } from "@/lib/vaults";

export default defineTool({
  name: "get_vault_stats",
  title: "Get vault market statistics",
  description: "Get current public market statistics (price, 24h volume, liquidity in USD) for one vault. Not a quote, yield promise or account balance.",
  inputSchema: { vault_id: z.string().max(20).describe("Vault id from list_vaults, e.g. btc.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ vault_id }, ctx) => {
    const vault = VAULTS.find((v) => v.id === vault_id);
    if (!vault) throw new ToolError("Unknown vault id; call list_vaults first.");
    const res = await fetch(`https://api.dexscreener.com/latest/dex/pairs/solana/${vault.pool}`, { signal: ctx.signal });
    if (!res.ok) throw new ToolError("Statistics are unavailable right now.");
    const json = (await res.json()) as { pair?: { priceUsd?: string; volume?: { h24?: number }; liquidity?: { usd?: number } } | null };
    const pair = json.pair;
    if (!pair) throw new ToolError("Statistics are unavailable right now.");
    const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
    const stats = { vault: vault.name, pair: vault.pair, price_usd: num(pair.priceUsd), volume_24h_usd: num(pair.volume?.h24), liquidity_usd: num(pair.liquidity?.usd) };
    const f = (v: number | null) => (v == null ? "unavailable" : `$${v.toLocaleString("en-US", { maximumFractionDigits: 6 })}`);
    return {
      content: [{ type: "text", text: `${stats.vault} (${stats.pair}): price ${f(stats.price_usd)}, 24h volume ${f(stats.volume_24h_usd)}, liquidity ${f(stats.liquidity_usd)}. Market data, not financial advice.` }],
      structuredContent: { stats },
    };
  },
});
