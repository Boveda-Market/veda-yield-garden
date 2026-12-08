import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-y-recibir-ayudas";
export const Route = createFileRoute("/blog/ahorrar-y-recibir-ayudas")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-y-recibir-ayudas"), "Page"),
});
