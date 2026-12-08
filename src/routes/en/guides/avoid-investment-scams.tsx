import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/avoid-investment-scams")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/invertir-sin-estafas"), component: lazyRouteComponent(() => import("@/content/guias/invertir-sin-estafas"), "Page") });
