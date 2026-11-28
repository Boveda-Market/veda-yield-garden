import { createFileRoute } from "@tanstack/react-router";
import { WithdrawalGuide, withdrawalGuideHead } from "@/components/withdrawal-guide";
export const Route = createFileRoute("/guias/retirar-paypal")({ staticData: { sitemap: true }, head: () => withdrawalGuideHead("paypal"), component: () => <WithdrawalGuide id="paypal" /> });
