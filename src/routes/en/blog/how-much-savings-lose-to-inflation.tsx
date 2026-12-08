import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/how-much-savings-lose-to-inflation")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-pierden-tus-ahorros-por-inflacion"), component: lazyRouteComponent(() => import("@/content/blog/cuanto-pierden-tus-ahorros-por-inflacion"), "Page"),
});
