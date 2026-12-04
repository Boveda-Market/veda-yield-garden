import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/agent/vaults")({
  staticData: { sitemap: false },
  server: { handlers: {
    GET: async ({ request }) => {
      const { agentMarketResponse } = await import("@/lib/agent-market.server");
      return agentMarketResponse(request);
    },
    OPTIONS: () => new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" } }),
  } },
});