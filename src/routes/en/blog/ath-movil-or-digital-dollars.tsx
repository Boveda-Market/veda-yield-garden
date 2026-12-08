import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/ath-movil-or-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ath-movil-o-dolares-digitales"), component: lazyRouteComponent(() => import("@/content/blog/ath-movil-o-dolares-digitales"), "Page"),
});
