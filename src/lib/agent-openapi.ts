import { PILOT_VAULTS } from "@/lib/pilot-deposit";

const metric = { type: ["number", "null"], minimum: 0 };
const error = { description: "Sanitized failure", content: { "application/json": { schema: { type: "object", properties: { error: { type: "string" } }, required: ["error"] } } } };

export const agentOpenApi = {
  openapi: "3.1.0",
  info: { title: "Bóveda Market Agent API", version: "2.0.0", description: "Read-only public market discovery. This API prepares, signs and sends nothing: deposits and every other operation are made by a person inside the Bóveda Market app. No sessions, private keys or account data are accepted or returned." },
  servers: [{ url: "https://bovedamarket.app" }],
  security: [],
  paths: {
    "/api/public/agent/vaults": {
      get: {
        operationId: "listVaultMarkets", summary: "Compare public vault market data and estimated simple APR",
        description: "No login required. Cached up to 60 seconds per Worker. Exact pool match required. Missing values are null; data_status describes coverage, not trading availability. APR is simple annualization of reported 24h pool fees / current TVL, not APY or personal return.",
        parameters: [{ name: "vault_id", in: "query", required: false, schema: { type: "string", enum: PILOT_VAULTS } }],
        responses: { "200": { description: "Public catalog, including partial or unavailable observations", content: { "application/json": { schema: { $ref: "#/components/schemas/MarketCatalog" } } } }, "400": error, "503": error },
      },
    },
  },
  components: {
    schemas: {
      MarketCatalog: {
        type: "object", required: ["version", "fetched_at", "cache_seconds", "methodology", "vaults"],
        properties: { version: { const: 1 }, fetched_at: { type: "string", format: "date-time", description: "Retrieval time, not upstream observation time." }, cache_seconds: { const: 60 }, methodology: { type: "string" }, vaults: { type: "array", maxItems: 6, items: { $ref: "#/components/schemas/VaultMarket" } } },
      },
      VaultMarket: {
        type: "object", required: ["id", "name", "pair", "pool_address", "risk", "estimated_apr_percent", "liquidity_usd", "fees_24h_usd", "volume_24h_usd", "price_usd", "data_status", "sources"],
        properties: {
          id: { type: "string", enum: PILOT_VAULTS }, name: { type: "string" }, pair: { type: "string" }, pool_address: { type: "string" }, risk: { type: "string", enum: ["Medio", "Alto", "Muy alto"] },
          estimated_apr_percent: metric, liquidity_usd: metric, fees_24h_usd: metric, volume_24h_usd: metric, price_usd: metric,
          data_status: { type: "string", enum: ["available", "partial", "unavailable"] }, sources: { type: "object", additionalProperties: { type: "string" } },
        },
      },
    },
  },
};