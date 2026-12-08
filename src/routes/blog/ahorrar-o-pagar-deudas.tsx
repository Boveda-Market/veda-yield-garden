import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-o-pagar-deudas";
export const Route = createFileRoute("/blog/ahorrar-o-pagar-deudas")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-o-pagar-deudas"), "Page"),
});
