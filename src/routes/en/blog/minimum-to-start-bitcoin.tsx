import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/minimum-to-start-bitcoin")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-minimo-empezar-bitcoin", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/cuanto-minimo-empezar-bitcoin"), "Page"),
});
