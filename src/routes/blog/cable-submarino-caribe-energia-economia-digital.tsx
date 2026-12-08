import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cable-submarino-caribe-energia-economia-digital";
export const Route = createFileRoute("/blog/cable-submarino-caribe-energia-economia-digital")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cable-submarino-caribe-energia-economia-digital"), "Page") });
