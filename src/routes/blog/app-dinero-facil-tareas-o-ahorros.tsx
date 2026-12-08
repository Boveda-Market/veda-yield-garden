import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/app-dinero-facil-tareas-o-ahorros";
export const Route = createFileRoute("/blog/app-dinero-facil-tareas-o-ahorros")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/app-dinero-facil-tareas-o-ahorros"), "Page"),
});
