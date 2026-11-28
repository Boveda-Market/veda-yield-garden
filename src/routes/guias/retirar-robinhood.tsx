import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-robinhood")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("robinhood"), component: () => <WithdrawalGuide id="robinhood" /> });
