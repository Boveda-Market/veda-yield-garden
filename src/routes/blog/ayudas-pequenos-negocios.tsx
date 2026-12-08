import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ayudas-pequenos-negocios";
export const Route = createFileRoute("/blog/ayudas-pequenos-negocios")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ayudas-pequenos-negocios"), "Page"),
});
