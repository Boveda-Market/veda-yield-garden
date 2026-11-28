import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-revolut")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("revolut"), component: () => <WithdrawalGuide id="revolut" /> });
