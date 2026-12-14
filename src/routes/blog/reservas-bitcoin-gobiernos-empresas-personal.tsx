import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/reservas-bitcoin-gobiernos-empresas-personal")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/reservas-bitcoin-gobiernos-empresas-personal"),
  component: lazyRouteComponent(
    () => import("@/content/blog/reservas-bitcoin-gobiernos-empresas-personal"),
    "Page",
  ),
});
