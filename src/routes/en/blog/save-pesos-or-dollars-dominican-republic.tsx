import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/save-pesos-or-dollars-dominican-republic")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-pesos-o-dolares-republica-dominicana"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-pesos-o-dolares-republica-dominicana"), "Page"),
});
