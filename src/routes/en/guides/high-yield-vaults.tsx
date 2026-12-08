import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/high-yield-vaults")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/bovedas-alto-rendimiento"), component: lazyRouteComponent(() => import("@/content/guias/bovedas-alto-rendimiento"), "Page") });
