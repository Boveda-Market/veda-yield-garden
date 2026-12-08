import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/saving-vs-investing")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-vs-invertir"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-vs-invertir"), "Page"),
});
