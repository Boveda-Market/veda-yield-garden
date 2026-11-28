import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-venmo")({ staticData: { sitemap: true }, head: () => incomingGuideHead("venmo"), component: () => <IncomingGuide id="venmo" /> });
