import { z } from "zod";
import { VAULTS, vaultRank } from "@/lib/vaults";
import { fetchPoolYield } from "@/lib/pool-yield";
import { fetchPoolStats } from "@/lib/pool-stats";

export const agentMarketInput = z.object({ vault_id: z.enum(["btc", "trump", "gta6", "dcty", "sol", "met"]).optional() }).strict();
export const MARKET_TTL_MS = 60_000;

/** One bounded upstream refresh per catalog per Worker, shared by HTTP and MCP. No credentials. */
export function createMarketReader() {
  let cached: { at: number; value: Awaited<ReturnType<typeof refresh>> } | null = null;
  let pending: ReturnType<typeof refresh> | null = null;
  async function refresh() {
    const signal = AbortSignal.timeout(8000);
    const vaults = await Promise.all([...VAULTS].sort((a, b) => vaultRank(a.id) - vaultRank(b.id)).map(async (vault) => {
      const [yieldResult, marketResult] = await Promise.allSettled([
        fetchPoolYield(vault.pool, signal), fetchPoolStats(vault.pool, signal),
      ]);
      const yieldData = yieldResult.status === "fulfilled" ? yieldResult.value : null;
      const market = marketResult.status === "fulfilled" ? marketResult.value : null;
      const apr = yieldData?.apr ?? null;
      const liquidity = yieldData?.tvl ?? null;
      const volume = market?.volume24h ?? null;
      const available = [apr, liquidity, volume, market?.price ?? null].filter((v) => v !== null).length;
      return {
        id: vault.id, name: vault.name, pair: vault.pair, pool_address: vault.pool, risk: vault.risk,
        estimated_apr_percent: apr, liquidity_usd: liquidity,
        fees_24h_usd: yieldData?.fees24h ?? null,
        volume_24h_usd: volume, price_usd: market?.price ?? null,
        data_status: available === 4 ? "available" : available > 0 ? "partial" : "unavailable",
        sources: { estimated_apr_percent: "Meteora Data API", liquidity_usd: "Meteora Data API", fees_24h_usd: "Meteora Data API", volume_24h_usd: "DexScreener", price_usd: "DexScreener" },
      };
    }));
    return {
      version: 1, fetched_at: new Date().toISOString(), cache_seconds: 60,
      methodology: "Estimated simple APR = reported pool fees over 24h / current pool TVL * 365 * 100. Not APY, personal yield, an execution quote or a guarantee. Missing metrics are null; data_status describes data coverage, not trading availability. fetched_at is retrieval time, not the provider observation time.",
      vaults,
    };
  }
  return async () => {
    if (cached && Date.now() - cached.at < MARKET_TTL_MS) return cached.value;
    if (pending) return pending;
    pending = refresh().then((value) => { cached = { at: Date.now(), value }; return value; }).finally(() => { pending = null; });
    return pending;
  };
}

export const readAgentMarkets = createMarketReader();

export async function agentMarketResponse(request: Request) {
  const url = new URL(request.url);
  const entries = [...url.searchParams.entries()];
  const input = agentMarketInput.safeParse(Object.fromEntries(entries));
  const headers = { "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff" };
  if (!input.success || entries.length > 1) return Response.json({ error: "invalid_input" }, { status: 400, headers: { ...headers, "Cache-Control": "no-store" } });
  try {
    const catalog = await readAgentMarkets();
    const vaults = input.data.vault_id ? catalog.vaults.filter((v) => v.id === input.data.vault_id) : catalog.vaults;
    // The in-memory cache bounds upstream work; no extra edge TTL can disguise older data as fresh.
    return Response.json({ ...catalog, vaults }, { headers: { ...headers, "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "temporarily_unavailable" }, { status: 503, headers: { ...headers, "Cache-Control": "no-store" } });
  }
}