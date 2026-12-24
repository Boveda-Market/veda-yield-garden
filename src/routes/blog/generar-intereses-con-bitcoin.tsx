import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/generar-intereses-con-bitcoin";
export const Route = createFileRoute("/blog/generar-intereses-con-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/generar-intereses-con-bitcoin"), "Page") });
