import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/save-or-pay-off-debt")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-o-pagar-deudas"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-o-pagar-deudas"), "Page"),
});
