import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/meteora-history-and-how-it-works")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/meteora-historia-y-como-funciona", { dateModified: "2026-12-24" }),
  component: lazyRouteComponent(() => import("@/content/blog/meteora-historia-y-como-funciona"), "Page"),
});