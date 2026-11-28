import { createFileRoute } from "@tanstack/react-router";
import { IncomingGuide } from "@/components/incoming-guide";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/transfer-from-paypal")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/transferir-desde-paypal"), component: () => <IncomingGuide id="paypal" /> });
