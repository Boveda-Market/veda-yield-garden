import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-coinbase")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("coinbase"), component: () => <WithdrawalGuide id="coinbase" /> });
