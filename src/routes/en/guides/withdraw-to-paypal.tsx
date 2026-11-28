import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide } from "@/components/withdrawal-guide";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/withdraw-to-paypal")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/retirar-paypal"), component: () => <WithdrawalGuide id="paypal" /> });
