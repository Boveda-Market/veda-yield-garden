import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/prediction-markets-vs-leveraged-trading")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/mercados-de-prediccion-vs-apalancamiento", { dateModified: "2026-12-24" }),
  component: lazyRouteComponent(
    () => import("@/content/blog/mercados-de-prediccion-vs-apalancamiento"),
    "Page",
  ),
});
