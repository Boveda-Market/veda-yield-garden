import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-pan-vs-snap-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-el-pan-y-snap-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/que-es-el-pan-y-snap-puerto-rico"), "Page"),
});
