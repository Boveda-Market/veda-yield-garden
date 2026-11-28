import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-kraken")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("kraken"), component: () => <WithdrawalGuide id="kraken" /> });
