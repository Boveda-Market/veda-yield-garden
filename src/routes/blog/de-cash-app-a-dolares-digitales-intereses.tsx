import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/de-cash-app-a-dolares-digitales-intereses";
export const Route = createFileRoute("/blog/de-cash-app-a-dolares-digitales-intereses")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/de-cash-app-a-dolares-digitales-intereses"), "Page") });
