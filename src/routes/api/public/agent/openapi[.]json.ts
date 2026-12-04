import { createFileRoute } from "@tanstack/react-router";
import { agentOpenApi } from "@/lib/agent-openapi";

export const Route = createFileRoute("/api/public/agent/openapi.json")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => Response.json(agentOpenApi, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } }) } },
});