import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/acciones-etf-o-cuenta-de-ahorro";
export const Route = createFileRoute("/blog/acciones-etf-o-cuenta-de-ahorro")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/acciones-etf-o-cuenta-de-ahorro"), "Page"),
});
