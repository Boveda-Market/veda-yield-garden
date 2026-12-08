import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico";
export const Route = createFileRoute("/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico"), "Page"),
});
