import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-robinhood")({ staticData: { sitemap: true }, head: () => incomingGuideHead("robinhood"), component: () => <IncomingGuide id="robinhood" /> });
