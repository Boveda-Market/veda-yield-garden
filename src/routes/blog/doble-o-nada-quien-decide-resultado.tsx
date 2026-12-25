import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/doble-o-nada-quien-decide-resultado")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/doble-o-nada-quien-decide-resultado", { dateModified: "2026-12-25" }),
  component: lazyRouteComponent(() => import("@/content/blog/doble-o-nada-quien-decide-resultado"), "Page"),
});
