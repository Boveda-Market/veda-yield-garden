import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/precio-bitcoin-volatilidad-comisiones-boveda")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/precio-bitcoin-volatilidad-comisiones-boveda"),
  component: lazyRouteComponent(() => import("@/content/blog/precio-bitcoin-volatilidad-comisiones-boveda"), "Page"),
});