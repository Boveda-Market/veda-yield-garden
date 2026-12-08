import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/app-seguro-depositos-puerto-rico";
export const Route = createFileRoute("/blog/app-seguro-depositos-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/app-seguro-depositos-puerto-rico"), "Page"),
});
