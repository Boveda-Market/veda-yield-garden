import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-bitso")({ staticData: { sitemap: true }, head: () => incomingGuideHead("bitso"), component: () => <IncomingGuide id="bitso" /> });
