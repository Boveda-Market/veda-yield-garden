import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-binance")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("binance"), component: () => <WithdrawalGuide id="binance" /> });
