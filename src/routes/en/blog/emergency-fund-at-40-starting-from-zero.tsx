import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/emergency-fund-at-40-starting-from-zero")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/fondo-de-emergencia-a-los-40-empezar-de-cero"), component: lazyRouteComponent(() => import("@/content/blog/fondo-de-emergencia-a-los-40-empezar-de-cero"), "Page"),
});
