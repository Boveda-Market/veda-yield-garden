import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/home-buying-assistance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/comprar-casa-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/comprar-casa-puerto-rico"), "Page"),
});
