import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/stocks-etfs-or-a-savings-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/acciones-etf-o-cuenta-de-ahorro"), component: lazyRouteComponent(() => import("@/content/blog/acciones-etf-o-cuenta-de-ahorro"), "Page"),
});
