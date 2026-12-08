import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico";
export const Route = createFileRoute("/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico"), "Page"),
});
