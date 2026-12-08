import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/retirar-bitcoin-a-cash-app";
export const Route = createFileRoute("/blog/retirar-bitcoin-a-cash-app")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/retirar-bitcoin-a-cash-app"), "Page") });
