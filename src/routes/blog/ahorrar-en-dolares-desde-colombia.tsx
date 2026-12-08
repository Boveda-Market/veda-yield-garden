import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-en-dolares-desde-colombia";
export const Route = createFileRoute("/blog/ahorrar-en-dolares-desde-colombia")({
  staticData: { sitemap: true },
  head: () => postHead("es", P),
  component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-dolares-desde-colombia"), "Page"),
});
