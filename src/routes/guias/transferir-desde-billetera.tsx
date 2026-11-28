import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide, incomingGuideHead } from "@/components/incoming-guide";
export const Route = createFileRoute("/guias/transferir-desde-billetera")({ staticData: { sitemap: true }, head: () => incomingGuideHead("billetera"), component: () => <IncomingGuide id="billetera" /> });
