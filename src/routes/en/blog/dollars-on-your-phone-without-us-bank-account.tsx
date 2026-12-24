import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/dollars-on-your-phone-without-us-bank-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos"), "Page"),
});
