import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-binance")({ staticData: { sitemap: true }, head: () => incomingGuideHead("binance"), component: () => <IncomingGuide id="binance" /> });
