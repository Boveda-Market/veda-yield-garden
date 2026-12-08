import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/bring-your-own-coins")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/trae-tus-monedas"), component: lazyRouteComponent(() => import("@/content/guias/trae-tus-monedas"), "Page") });
