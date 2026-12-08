import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/comprar-casa-puerto-rico";
export const Route = createFileRoute("/blog/comprar-casa-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/comprar-casa-puerto-rico"), "Page"),
});
