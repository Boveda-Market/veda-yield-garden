import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/miedo-caida-bitcoin-holdear";
export const Route = createFileRoute("/blog/miedo-caida-bitcoin-holdear")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/miedo-caida-bitcoin-holdear"), "Page") });
