import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";
export const Route = createFileRoute("/en/guides/cash-app-bitcoin-to-vault")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/bitcoin-cash-app-boveda"), component: lazyRouteComponent(() => import("@/content/guias/bitcoin-cash-app-boveda"), "Page") });
