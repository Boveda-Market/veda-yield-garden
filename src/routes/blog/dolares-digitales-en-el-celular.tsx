import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/dolares-digitales-en-el-celular";
export const Route = createFileRoute("/blog/dolares-digitales-en-el-celular")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/dolares-digitales-en-el-celular"), "Page") });
