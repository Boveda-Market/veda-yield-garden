import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/repair-credit-free-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/reparar-credito-gratis-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/reparar-credito-gratis-puerto-rico"), "Page"),
});
