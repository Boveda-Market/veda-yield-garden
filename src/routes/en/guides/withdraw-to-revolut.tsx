import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide } from "@/components/withdrawal-guide";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/withdraw-to-revolut")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/retirar-revolut"), component: () => <WithdrawalGuide id="revolut" /> });
