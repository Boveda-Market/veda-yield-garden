import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/agent/manifest.json")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => Response.json({
    name: "Bóveda Market",
    version: 3,
    access: "read-only",
    publicDiscovery: { vaults: "/api/public/agent/vaults", openapi: "/api/public/agent/openapi.json", mcp: "/mcp", documentation: "/agents/README.md", agentKitAdapter: "/agents/boveda-agent-kit.mjs", authentication: "none for public market reads; no account data", cacheSeconds: 60 },
    execution: "None. This interface prepares, signs and sends nothing. Deposits, withdrawals and every other operation are made by a person inside the Bóveda Market app.",
    restrictions: ["Read-only: public vault market data and educational articles", "No deposits, withdrawals, transaction preparation, signing or broadcasting", "No sessions, signer credentials, key import or private account records", "No code changes or arbitrary RPC", "Do not automate the app on a person's behalf: operations are meant for people"],
    documentation: "/llms.txt",
  }, { headers: { "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } }) } },
});