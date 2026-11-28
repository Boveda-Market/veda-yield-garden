import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide } from "@/components/withdrawal-guide";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/withdraw-to-venmo")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/retirar-venmo"), component: () => <WithdrawalGuide id="venmo" /> });
