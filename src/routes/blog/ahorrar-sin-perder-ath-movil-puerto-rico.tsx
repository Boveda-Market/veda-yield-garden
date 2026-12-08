import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-sin-perder-ath-movil-puerto-rico";
export const Route = createFileRoute("/blog/ahorrar-sin-perder-ath-movil-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-sin-perder-ath-movil-puerto-rico"), "Page"),
});
