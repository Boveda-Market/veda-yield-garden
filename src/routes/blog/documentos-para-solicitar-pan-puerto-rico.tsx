import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/documentos-para-solicitar-pan-puerto-rico";
export const Route = createFileRoute("/blog/documentos-para-solicitar-pan-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/documentos-para-solicitar-pan-puerto-rico"), "Page"),
});
