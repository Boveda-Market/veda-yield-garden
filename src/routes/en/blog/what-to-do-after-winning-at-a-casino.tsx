import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-to-do-after-winning-at-a-casino")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-hacer-despues-de-ganar-en-un-casino"), component: lazyRouteComponent(() => import("@/content/blog/que-hacer-despues-de-ganar-en-un-casino"), "Page"),
});
