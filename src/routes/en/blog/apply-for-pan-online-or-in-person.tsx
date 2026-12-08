import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/apply-for-pan-online-or-in-person")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/solicitar-pan-en-linea-o-en-oficina"), component: lazyRouteComponent(() => import("@/content/blog/solicitar-pan-en-linea-o-en-oficina"), "Page"),
});
