import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/casino-bitcoin-cash-app")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-casino-cash-app"), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-casino-cash-app"), "Page") });
