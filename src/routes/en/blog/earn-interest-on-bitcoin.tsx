import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/earn-interest-on-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/generar-intereses-con-bitcoin"), component: lazyRouteComponent(() => import("@/content/blog/generar-intereses-con-bitcoin"), "Page") });
