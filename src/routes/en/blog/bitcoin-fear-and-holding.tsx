import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-fear-and-holding")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/miedo-caida-bitcoin-holdear"), component: lazyRouteComponent(() => import("@/content/blog/miedo-caida-bitcoin-holdear"), "Page") });
