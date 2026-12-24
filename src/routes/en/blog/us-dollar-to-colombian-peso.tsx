import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/us-dollar-to-colombian-peso")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolar-a-peso-colombiano", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/dolar-a-peso-colombiano"), "Page") });
