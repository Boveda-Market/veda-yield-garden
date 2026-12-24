import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/mercados-de-prediccion-vs-apalancamiento")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/mercados-de-prediccion-vs-apalancamiento", { dateModified: "2026-12-24" }),
  component: lazyRouteComponent(
    () => import("@/content/blog/mercados-de-prediccion-vs-apalancamiento"),
    "Page",
  ),
});
