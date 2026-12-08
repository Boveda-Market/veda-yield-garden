import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-scam-likely-calls-defi-security")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-significa-scam-likely-estafas-defi"), component: lazyRouteComponent(() => import("@/content/blog/que-significa-scam-likely-estafas-defi"), "Page") });
