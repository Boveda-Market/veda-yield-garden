import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales";
export const Route = createFileRoute("/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales"), "Page"),
});
