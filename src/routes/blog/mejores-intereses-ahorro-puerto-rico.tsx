import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/mejores-intereses-ahorro-puerto-rico";
export const Route = createFileRoute("/blog/mejores-intereses-ahorro-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/mejores-intereses-ahorro-puerto-rico"), "Page"),
});
