import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-price-volatility-vault-fees")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/precio-bitcoin-volatilidad-comisiones-boveda"),
  component: lazyRouteComponent(() => import("@/content/blog/precio-bitcoin-volatilidad-comisiones-boveda"), "Page"),
});