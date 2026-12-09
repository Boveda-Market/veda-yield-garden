import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/cash-app-to-digital-dollars-earn-interest")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/de-cash-app-a-dolares-digitales-intereses"), component: lazyRouteComponent(() => import("@/content/blog/de-cash-app-a-dolares-digitales-intereses"), "Page") });
