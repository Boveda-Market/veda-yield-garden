import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/bitcoin-coinbase-cash-app")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/bitcoin-coinbase-cash-app"), component: lazyRouteComponent(() => import("@/content/guias/bitcoin-coinbase-cash-app"), "Page") });
