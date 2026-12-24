import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos";
export const Route = createFileRoute("/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos")({
  staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos"), "Page"),
});
