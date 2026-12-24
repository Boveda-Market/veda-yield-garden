import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const PATH = "/blog/meteora-historia-y-como-funciona";
export const Route = createFileRoute("/blog/meteora-historia-y-como-funciona")({
  staticData: { sitemap: true }, head: () => postHead("es", PATH, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/meteora-historia-y-como-funciona"), "Page"),
});
