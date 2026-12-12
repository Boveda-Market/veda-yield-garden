import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/plan-401k-bloqueado-retiro-puerto-rico")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/plan-401k-bloqueado-retiro-puerto-rico"),
  component: lazyRouteComponent(() => import("@/content/blog/plan-401k-bloqueado-retiro-puerto-rico"), "Page"),
});
