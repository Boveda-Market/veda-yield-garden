import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-billetera")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("billetera"), component: () => <WithdrawalGuide id="billetera" /> });
