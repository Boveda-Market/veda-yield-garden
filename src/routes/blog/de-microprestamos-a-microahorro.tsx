import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/de-microprestamos-a-microahorro";
export const Route = createFileRoute("/blog/de-microprestamos-a-microahorro")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/de-microprestamos-a-microahorro"), "Page") });
