import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-piden-para-un-prestamo-rapido-puerto-rico";
export const Route = createFileRoute("/blog/que-piden-para-un-prestamo-rapido-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-piden-para-un-prestamo-rapido-puerto-rico"), "Page"),
});
