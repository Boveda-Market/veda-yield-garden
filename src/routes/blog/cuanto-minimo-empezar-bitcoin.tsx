import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cuanto-minimo-empezar-bitcoin";
export const Route = createFileRoute("/blog/cuanto-minimo-empezar-bitcoin")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/cuanto-minimo-empezar-bitcoin"), "Page"),
});
