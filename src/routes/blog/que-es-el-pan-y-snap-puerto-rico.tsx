import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-es-el-pan-y-snap-puerto-rico";
export const Route = createFileRoute("/blog/que-es-el-pan-y-snap-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-es-el-pan-y-snap-puerto-rico"), "Page"),
});
