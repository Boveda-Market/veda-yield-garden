import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-hacer-despues-de-ganar-en-un-casino";
export const Route = createFileRoute("/blog/que-hacer-despues-de-ganar-en-un-casino")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-hacer-despues-de-ganar-en-un-casino"), "Page"),
});
