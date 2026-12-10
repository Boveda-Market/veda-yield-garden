import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/daily-liquidity-vs-fixed-term-deposits")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/liquidez-diaria-vs-plazos-fijos"), component: lazyRouteComponent(() => import("@/content/blog/liquidez-diaria-vs-plazos-fijos"), "Page") });
