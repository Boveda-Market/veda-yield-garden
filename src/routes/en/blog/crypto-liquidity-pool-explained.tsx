import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/crypto-liquidity-pool-explained")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/piscina-de-liquidez-explicada", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/piscina-de-liquidez-explicada"), "Page"),
});
