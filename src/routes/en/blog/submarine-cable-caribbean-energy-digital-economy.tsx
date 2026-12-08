import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/submarine-cable-caribbean-energy-digital-economy")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cable-submarino-caribe-energia-economia-digital"), component: lazyRouteComponent(() => import("@/content/blog/cable-submarino-caribe-energia-economia-digital"), "Page") });
