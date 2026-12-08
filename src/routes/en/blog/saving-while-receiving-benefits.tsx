import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/saving-while-receiving-benefits")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-y-recibir-ayudas"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-y-recibir-ayudas"), "Page"),
});
