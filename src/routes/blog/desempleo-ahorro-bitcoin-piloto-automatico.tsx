import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/desempleo-ahorro-bitcoin-piloto-automatico";
export const Route = createFileRoute("/blog/desempleo-ahorro-bitcoin-piloto-automatico")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/desempleo-ahorro-bitcoin-piloto-automatico"), "Page") });
