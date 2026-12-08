import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/comision-transferir-cash-app-al-banco";
export const Route = createFileRoute("/blog/comision-transferir-cash-app-al-banco")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/comision-transferir-cash-app-al-banco"), "Page"),
});
