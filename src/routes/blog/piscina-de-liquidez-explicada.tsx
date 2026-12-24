import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/piscina-de-liquidez-explicada";
export const Route = createFileRoute("/blog/piscina-de-liquidez-explicada")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/piscina-de-liquidez-explicada"), "Page"),
});
