import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide } from "@/components/withdrawal-guide";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/withdraw-to-robinhood")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/retirar-robinhood"), component: () => <WithdrawalGuide id="robinhood" /> });
