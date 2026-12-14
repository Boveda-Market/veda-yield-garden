import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/wyoming-llc-vs-puerto-rico-privacy")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/llc-wyoming-vs-puerto-rico-privacidad"),
  component: lazyRouteComponent(() => import("@/content/blog/llc-wyoming-vs-puerto-rico-privacidad"), "Page"),
});
