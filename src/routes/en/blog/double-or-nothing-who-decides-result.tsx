import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/double-or-nothing-who-decides-result")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/doble-o-nada-quien-decide-resultado", { dateModified: "2026-12-25" }),
  component: lazyRouteComponent(() => import("@/content/blog/doble-o-nada-quien-decide-resultado"), "Page"),
});
