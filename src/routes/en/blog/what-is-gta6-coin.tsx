import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-gta6-coin")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-gta6-coin"), component: lazyRouteComponent(() => import("@/content/blog/que-es-gta6-coin"), "Page") });
