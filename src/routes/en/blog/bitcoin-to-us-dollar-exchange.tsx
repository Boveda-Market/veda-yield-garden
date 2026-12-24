import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-to-us-dollar-exchange")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cambio-de-bitcoin-a-dolar", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/cambio-de-bitcoin-a-dolar"), "Page") });
