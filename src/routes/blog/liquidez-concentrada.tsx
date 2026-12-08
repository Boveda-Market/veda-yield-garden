import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/liquidez-concentrada";
export const Route = createFileRoute("/blog/liquidez-concentrada")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/liquidez-concentrada"), "Page") });
