import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/hackeo-binance-llaves";
export const Route = createFileRoute("/blog/hackeo-binance-llaves")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/hackeo-binance-llaves"), "Page") });
