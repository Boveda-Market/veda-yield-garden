import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-pesos-o-dolares-republica-dominicana";
export const Route = createFileRoute("/blog/ahorrar-pesos-o-dolares-republica-dominicana")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-pesos-o-dolares-republica-dominicana"), "Page"),
});
