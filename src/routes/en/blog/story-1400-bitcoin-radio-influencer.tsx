import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/story-1400-bitcoin-radio-influencer")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/historia-1400-bitcoin-influencer-radio"), component: lazyRouteComponent(() => import("@/content/blog/historia-1400-bitcoin-influencer-radio"), "Page") });
