import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/why-is-the-apr-so-high")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/por-que-el-apr-es-tan-alto", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/por-que-el-apr-es-tan-alto"), "Page") });
