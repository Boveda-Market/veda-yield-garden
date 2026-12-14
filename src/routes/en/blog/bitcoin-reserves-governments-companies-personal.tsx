import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/bitcoin-reserves-governments-companies-personal")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/reservas-bitcoin-gobiernos-empresas-personal"),
  component: lazyRouteComponent(
    () => import("@/content/blog/reservas-bitcoin-gobiernos-empresas-personal"),
    "Page",
  ),
});
