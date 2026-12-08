import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/how-saving-at-a-credit-union-works")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-cooperativa"), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-cooperativa"), "Page"),
});
