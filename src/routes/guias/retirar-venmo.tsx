import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-venmo")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("venmo"), component: () => <WithdrawalGuide id="venmo" /> });
