import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ath-movil-o-dolares-digitales";
export const Route = createFileRoute("/blog/ath-movil-o-dolares-digitales")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ath-movil-o-dolares-digitales"), "Page"),
});
