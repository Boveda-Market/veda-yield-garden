import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/from-microloans-to-micro-savings")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/de-microprestamos-a-microahorro"), component: lazyRouteComponent(() => import("@/content/blog/de-microprestamos-a-microahorro"), "Page") });
