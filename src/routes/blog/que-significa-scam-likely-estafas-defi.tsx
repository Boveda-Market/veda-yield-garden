import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/que-significa-scam-likely-estafas-defi";
export const Route = createFileRoute("/blog/que-significa-scam-likely-estafas-defi")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/que-significa-scam-likely-estafas-defi"), "Page") });
