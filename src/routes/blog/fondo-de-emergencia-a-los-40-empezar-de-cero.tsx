import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/fondo-de-emergencia-a-los-40-empezar-de-cero";
export const Route = createFileRoute("/blog/fondo-de-emergencia-a-los-40-empezar-de-cero")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/fondo-de-emergencia-a-los-40-empezar-de-cero"), "Page"),
});
