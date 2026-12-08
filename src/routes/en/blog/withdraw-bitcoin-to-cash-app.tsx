import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/withdraw-bitcoin-to-cash-app")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/retirar-bitcoin-a-cash-app"), component: lazyRouteComponent(() => import("@/content/blog/retirar-bitcoin-a-cash-app"), "Page") });
