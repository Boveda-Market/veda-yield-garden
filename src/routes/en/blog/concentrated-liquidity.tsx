import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/concentrated-liquidity")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/liquidez-concentrada"), component: lazyRouteComponent(() => import("@/content/blog/liquidez-concentrada"), "Page") });
