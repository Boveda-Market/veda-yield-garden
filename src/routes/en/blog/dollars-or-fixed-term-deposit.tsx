import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/dollars-or-fixed-term-deposit")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolares-o-plazo-fijo"), component: lazyRouteComponent(() => import("@/content/blog/dolares-o-plazo-fijo"), "Page"),
});
