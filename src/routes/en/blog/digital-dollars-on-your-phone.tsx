import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/digital-dollars-on-your-phone")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolares-digitales-en-el-celular"), component: lazyRouteComponent(() => import("@/content/blog/dolares-digitales-en-el-celular"), "Page") });
