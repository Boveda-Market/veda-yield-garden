import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-vs-invertir";
export const Route = createFileRoute("/blog/ahorrar-vs-invertir")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-vs-invertir"), "Page"),
});
