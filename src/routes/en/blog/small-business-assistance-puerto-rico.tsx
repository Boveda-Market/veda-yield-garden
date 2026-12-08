import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/small-business-assistance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ayudas-pequenos-negocios"), component: lazyRouteComponent(() => import("@/content/blog/ayudas-pequenos-negocios"), "Page"),
});
