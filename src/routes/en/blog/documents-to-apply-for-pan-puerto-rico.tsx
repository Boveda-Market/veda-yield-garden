import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/documents-to-apply-for-pan-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/documentos-para-solicitar-pan-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/documentos-para-solicitar-pan-puerto-rico"), "Page"),
});
