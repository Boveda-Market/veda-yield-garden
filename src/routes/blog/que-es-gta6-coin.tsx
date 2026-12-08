import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-es-gta6-coin";
export const Route = createFileRoute("/blog/que-es-gta6-coin")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-es-gta6-coin"), "Page") });
