import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/senales-estafa-prestamo-puerto-rico";
export const Route = createFileRoute("/blog/senales-estafa-prestamo-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/senales-estafa-prestamo-puerto-rico"), "Page"),
});
