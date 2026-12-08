import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/bitcoin-casino-cash-app";
export const Route = createFileRoute("/blog/bitcoin-casino-cash-app")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-casino-cash-app"), "Page") });
