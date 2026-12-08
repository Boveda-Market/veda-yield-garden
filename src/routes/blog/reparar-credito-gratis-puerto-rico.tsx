import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/reparar-credito-gratis-puerto-rico";
export const Route = createFileRoute("/blog/reparar-credito-gratis-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/reparar-credito-gratis-puerto-rico"), "Page"),
});
