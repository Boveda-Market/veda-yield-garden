import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/coinbase-unavailable")({
  staticData: { sitemap: true },
  head: () => guideHeadEn("/guias/coinbase-no-disponible"),
  component: lazyRouteComponent(() => import("@/content/guias/coinbase-no-disponible"), "Page"),
});
