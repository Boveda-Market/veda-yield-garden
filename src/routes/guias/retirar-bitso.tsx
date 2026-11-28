import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-bitso")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("bitso"), component: () => <WithdrawalGuide id="bitso" /> });
