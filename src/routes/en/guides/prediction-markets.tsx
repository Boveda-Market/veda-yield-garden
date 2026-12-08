import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/prediction-markets")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/mercados-de-prediccion"), component: lazyRouteComponent(() => import("@/content/guias/mercados-de-prediccion"), "Page") });
