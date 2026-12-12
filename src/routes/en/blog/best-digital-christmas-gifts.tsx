import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/best-digital-christmas-gifts")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/mejores-regalos-digitales-navidad"),
  component: lazyRouteComponent(() => import("@/content/blog/mejores-regalos-digitales-navidad"), "Page"),
});