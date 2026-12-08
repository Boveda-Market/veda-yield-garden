import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/ahorrar-viaje-republica-dominicana-dolares-euros";
export const Route = createFileRoute("/blog/ahorrar-viaje-republica-dominicana-dolares-euros")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-viaje-republica-dominicana-dolares-euros"), "Page"),
});
