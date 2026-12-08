import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/withdraw-to-cash-app-bitcoin")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/retirar-cash-app-bitcoin"), component: lazyRouteComponent(() => import("@/content/guias/retirar-cash-app-bitcoin"), "Page") });
