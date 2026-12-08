import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cuanto-pierden-tus-ahorros-por-inflacion";
export const Route = createFileRoute("/blog/cuanto-pierden-tus-ahorros-por-inflacion")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cuanto-pierden-tus-ahorros-por-inflacion"), "Page"),
});
