import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/dolares-o-plazo-fijo";
export const Route = createFileRoute("/blog/dolares-o-plazo-fijo")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/dolares-o-plazo-fijo"), "Page"),
});
