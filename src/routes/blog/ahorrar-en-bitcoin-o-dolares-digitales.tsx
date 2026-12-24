import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-en-bitcoin-o-dolares-digitales";
export const Route = createFileRoute("/blog/ahorrar-en-bitcoin-o-dolares-digitales")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-bitcoin-o-dolares-digitales"), "Page"),
});
