import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/sitios-secretos-dinero-dolares-digitales";
export const Route = createFileRoute("/blog/sitios-secretos-dinero-dolares-digitales")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/sitios-secretos-dinero-dolares-digitales"), "Page") });
