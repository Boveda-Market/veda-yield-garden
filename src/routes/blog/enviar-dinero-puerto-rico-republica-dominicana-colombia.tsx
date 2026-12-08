import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia";
export const Route = createFileRoute("/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia"), "Page"),
});
