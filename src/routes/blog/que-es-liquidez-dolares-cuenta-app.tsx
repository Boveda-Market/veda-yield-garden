import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-es-liquidez-dolares-cuenta-app";
export const Route = createFileRoute("/blog/que-es-liquidez-dolares-cuenta-app")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-es-liquidez-dolares-cuenta-app"), "Page"),
});
