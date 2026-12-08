import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/travel-savings-dominican-republic-dollars-euros")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-viaje-republica-dominicana-dolares-euros"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-viaje-republica-dominicana-dolares-euros"), "Page"),
});
