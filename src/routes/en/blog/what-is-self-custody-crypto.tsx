import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-self-custody-crypto")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/autocustodia-llave-inteligente"), component: lazyRouteComponent(() => import("@/content/blog/autocustodia-llave-inteligente"), "Page"),
});
