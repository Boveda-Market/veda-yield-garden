import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/concentrated-liquidity")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/liquidez-concentrada", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/liquidez-concentrada"), "Page") });
