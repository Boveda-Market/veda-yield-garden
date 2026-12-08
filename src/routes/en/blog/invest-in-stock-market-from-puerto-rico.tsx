import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/invest-in-stock-market-from-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico"), "Page"),
});
