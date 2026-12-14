import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/llc-wyoming-vs-puerto-rico-privacidad")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/llc-wyoming-vs-puerto-rico-privacidad"),
  component: lazyRouteComponent(() => import("@/content/blog/llc-wyoming-vs-puerto-rico-privacidad"), "Page"),
});
