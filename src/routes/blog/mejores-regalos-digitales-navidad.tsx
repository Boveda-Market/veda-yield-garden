import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/mejores-regalos-digitales-navidad")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/mejores-regalos-digitales-navidad"),
  component: lazyRouteComponent(() => import("@/content/blog/mejores-regalos-digitales-navidad"), "Page"),
});