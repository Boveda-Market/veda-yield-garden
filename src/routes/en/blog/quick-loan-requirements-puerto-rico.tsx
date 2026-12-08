import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/quick-loan-requirements-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-piden-para-un-prestamo-rapido-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/que-piden-para-un-prestamo-rapido-puerto-rico"), "Page"),
});
