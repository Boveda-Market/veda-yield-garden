import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/strategic-bitcoin-reserve-start-from-20")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/reserva-estrategica-bitcoin-desde-20-dolares"), component: lazyRouteComponent(() => import("@/content/blog/reserva-estrategica-bitcoin-desde-20-dolares"), "Page") });