import { createFileRoute } from "@tanstack/react-router";
import { agentReadOnly } from "@/lib/agent-access";

// Retired: kept only so earlier integrations receive a clear read-only answer instead of a missing page.
export const Route = createFileRoute("/api/public/agent/compose")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => agentReadOnly(), POST: () => agentReadOnly() } },
});
