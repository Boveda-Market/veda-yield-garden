import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/easy-money-app-tasks-or-savings")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/app-dinero-facil-tareas-o-ahorros"), component: lazyRouteComponent(() => import("@/content/blog/app-dinero-facil-tareas-o-ahorros"), "Page"),
});
