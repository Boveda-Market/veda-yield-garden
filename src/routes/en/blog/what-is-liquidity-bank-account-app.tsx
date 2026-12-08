import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/what-is-liquidity-bank-account-app")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-liquidez-dolares-cuenta-app"), component: lazyRouteComponent(() => import("@/content/blog/que-es-liquidez-dolares-cuenta-app"), "Page"),
});
