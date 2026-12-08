import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/earn-interest-on-bitcoin")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/ganar-intereses-bitcoin"), component: lazyRouteComponent(() => import("@/content/guias/ganar-intereses-bitcoin"), "Page") });
