import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/best-savings-interest-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/mejores-intereses-ahorro-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/mejores-intereses-ahorro-puerto-rico"), "Page"),
});
