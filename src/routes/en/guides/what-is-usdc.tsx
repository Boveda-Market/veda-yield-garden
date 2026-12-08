import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/what-is-usdc")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/que-es-usdc"), component: lazyRouteComponent(() => import("@/content/guias/que-es-usdc"), "Page") });
