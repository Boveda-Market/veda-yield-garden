import { PILOT_VAULTS } from "@/lib/pilot-deposit";

const metric = { type: ["number", "null"], minimum: 0 };
const error = { description: "Sanitized failure", content: { "application/json": { schema: { type: "object", properties: { error: { type: "string" } }, required: ["error"] } } } };

export const agentOpenApi = {
  openapi: "3.1.0",
  info: { title: "Bóveda Market Agent API", version: "1.0.0", description: "Public read-only market discovery. Deposit preparation requires an existing Privy session and a linked wallet owned by the caller; no OAuth flow is provided by this API. The API never signs as the owner or broadcasts. No private keys or slippage overrides accepted." },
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
    "/api/public/agent/compose": {
      post: {
        operationId: "prepareOwnedWalletDeposit", summary: "Prepare a deposit for review and owner signing; never send",
        description: "Existing Privy ES256 access token required. Wallet must be linked to that session. Limits: 4 preparations per minute per authenticated subject per Worker, one at a time. Review current amounts and expiry before signing independently. Do not retry by increasing slippage. This is not an autonomous execution action.",
        security: [{ PrivySession: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/DepositInput" } } } },
        responses: {
          "200": { description: "Fresh simulated transaction missing owner signature; may contain ephemeral position NFT signature", content: { "application/json": { schema: { $ref: "#/components/schemas/PreparedDeposit" } } } },
          "400": error, "401": error, "403": error, "422": error, "429": error, "503": error,
        },
      },
    },
  },
  components: {
    securitySchemes: { PrivySession: { type: "http", scheme: "bearer", bearerFormat: "Privy ES256 JWT", description: "An existing user session; not an API key, OAuth integration or private key." } },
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
      DepositInput: {
        type: "object", additionalProperties: false, required: ["wallet", "vaultId", "amount"],
        properties: {
          wallet: { type: "string", pattern: "^[1-9A-HJ-NP-Za-km-z]{32,44}$" }, vaultId: { type: "string", enum: PILOT_VAULTS },
          amount: { type: "string", pattern: "^\\d{1,5}(\\.\\d{1,6})?$", description: "Decimal dollars from 0.50 to 5000; validated numerically on the server." },
          position: { type: "string", pattern: "^[1-9A-HJ-NP-Za-km-z]{32,44}$", description: "Optional existing caller-owned position." },
        },
      },
      PreparedDeposit: {
        type: "object", required: ["version", "action", "wallet", "vaultId", "amountUsd", "serviceUsd", "depositUsd", "transaction", "lastValidBlockHeight", "position", "walletSignatureRequired", "sent", "slippage"],
        properties: {
          version: { const: 1 }, action: { const: "deposit" }, wallet: { type: "string" }, vaultId: { type: "string", enum: PILOT_VAULTS },
          amountUsd: { type: "string" }, serviceUsd: { type: "string" }, depositUsd: { type: "string" }, transaction: { type: "string", description: "Base64 transaction; owner signature absent." }, lastValidBlockHeight: { type: "integer" }, position: { type: "string" }, walletSignatureRequired: { const: true }, sent: { const: false }, slippage: { const: "automatic" },
        },
      },
    },
  },
};