import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/agent/manifest.json")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => Response.json({
    name: "Bóveda Market",
    version: 2,
    publicDiscovery: { vaults: "/api/public/agent/vaults", openapi: "/api/public/agent/openapi.json", mcp: "/mcp", documentation: "/agents/README.md", agentKitAdapter: "/agents/boveda-agent-kit.mjs", authentication: "none for public market reads; no account data", cacheSeconds: 60 },
    authentication: { type: "Privy ES256 access token", header: "Authorization: Bearer <access-token>", requirement: "Authenticate through Privy using the wallet you own. Anonymous composition is not supported." },
    operations: [{ method: "POST", path: "/api/public/agent/compose", action: "deposit", input: { wallet: "owned linked wallet address", vaultId: ["sol", "met", "gta6", "dcty", "trump", "btc"], amount: "USD decimal string between 0.50 and 5000", position: "optional owned position address" } }],
    execution: "Fresh simulation returns a transaction missing the owner's signature. The owner or its authorized agent may sign and broadcast independently. New positions may already carry an ephemeral NFT signature. Bóveda never receives the owner's private key through this API.",
    restrictions: ["No code changes, arbitrary RPC, private account records, signer credentials or key import", "No caller-selected destinations, fees, programs or slippage", "No delegated Autopilot signing through this API", "Automatic slippage and existing pool, ownership, budget and transaction-size checks remain in force", "Rate-limited per authenticated subject per Worker instance; 4 preparations per minute, one at a time", "Quotes expire at lastValidBlockHeight; prepare again rather than widening slippage", "No automatic retries that sign or send transactions on your behalf"],
    documentation: "/llms.txt",
  }, { headers: { "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } }) } },
});