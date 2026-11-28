import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-coinbase")({ staticData: { sitemap: true }, head: () => incomingGuideHead("coinbase"), component: () => <IncomingGuide id="coinbase" /> });
