import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-kraken")({ staticData: { sitemap: true }, head: () => incomingGuideHead("kraken"), component: () => <IncomingGuide id="kraken" /> });
