import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/autocustodia-llave-inteligente";
export const Route = createFileRoute("/blog/autocustodia-llave-inteligente")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/autocustodia-llave-inteligente"), "Page"),
});
