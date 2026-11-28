import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-strike")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("strike"), component: () => <WithdrawalGuide id="strike" /> });
