import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/historia-1400-bitcoin-influencer-radio";
export const Route = createFileRoute("/blog/historia-1400-bitcoin-influencer-radio")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/historia-1400-bitcoin-influencer-radio"), "Page") });
