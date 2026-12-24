import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/save-in-bitcoin-or-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-en-bitcoin-o-dolares-digitales", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/ahorrar-en-bitcoin-o-dolares-digitales"), "Page"),
});
