import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/401k-blackout-retirement-savings")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/plan-401k-bloqueado-retiro-puerto-rico"),
  component: lazyRouteComponent(() => import("@/content/blog/plan-401k-bloqueado-retiro-puerto-rico"), "Page"),
});
