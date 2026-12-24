import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/por-que-el-apr-es-tan-alto";
export const Route = createFileRoute("/blog/por-que-el-apr-es-tan-alto")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/por-que-el-apr-es-tan-alto"), "Page") });
