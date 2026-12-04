import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/agent/compose")({
  staticData: { sitemap: false },
  server: { handlers: { POST: async ({ request }) => {
    const { composeAgentDeposit } = await import("@/lib/agent-access.server");
    return composeAgentDeposit(request);
  } } },
});