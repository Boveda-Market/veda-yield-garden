import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/como-funciona-boveda-bitcoin";
export const Route = createFileRoute("/blog/como-funciona-boveda-bitcoin")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/como-funciona-boveda-bitcoin"), "Page"),
});
