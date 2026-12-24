import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/reserva-estrategica-bitcoin-desde-20-dolares";
export const Route = createFileRoute("/blog/reserva-estrategica-bitcoin-desde-20-dolares")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/reserva-estrategica-bitcoin-desde-20-dolares"), "Page") });
