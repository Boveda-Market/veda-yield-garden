import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/goodbye-cash-puerto-rico-penny-law")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico"), "Page"),
});
