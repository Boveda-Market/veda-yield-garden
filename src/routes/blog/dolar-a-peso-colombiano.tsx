import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/dolar-a-peso-colombiano";
export const Route = createFileRoute("/blog/dolar-a-peso-colombiano")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/dolar-a-peso-colombiano"), "Page") });
