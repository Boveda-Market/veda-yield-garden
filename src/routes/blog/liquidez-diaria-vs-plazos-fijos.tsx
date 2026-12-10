import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
const P = "/blog/liquidez-diaria-vs-plazos-fijos";
export const Route = createFileRoute("/blog/liquidez-diaria-vs-plazos-fijos")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/liquidez-diaria-vs-plazos-fijos"), "Page") });
