import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/save-without-losing-ath-movil-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-sin-perder-ath-movil-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-sin-perder-ath-movil-puerto-rico"), "Page"),
});
