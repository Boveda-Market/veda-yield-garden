import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-en-cooperativa";
export const Route = createFileRoute("/blog/ahorrar-en-cooperativa")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-cooperativa"), "Page"),
});
