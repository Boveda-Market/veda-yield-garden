import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-paypal")({ staticData: { sitemap: true }, head: () => incomingGuideHead("paypal"), component: () => <IncomingGuide id="paypal" /> });
