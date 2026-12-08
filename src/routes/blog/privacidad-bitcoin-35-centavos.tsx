import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/privacidad-bitcoin-35-centavos";
export const Route = createFileRoute("/blog/privacidad-bitcoin-35-centavos")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/privacidad-bitcoin-35-centavos"), "Page") });
