import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cambio-de-bitcoin-a-dolar";
export const Route = createFileRoute("/blog/cambio-de-bitcoin-a-dolar")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/cambio-de-bitcoin-a-dolar"), "Page") });
