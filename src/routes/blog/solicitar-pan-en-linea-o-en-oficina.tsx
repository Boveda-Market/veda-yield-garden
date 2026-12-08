import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/solicitar-pan-en-linea-o-en-oficina";
export const Route = createFileRoute("/blog/solicitar-pan-en-linea-o-en-oficina")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/solicitar-pan-en-linea-o-en-oficina"), "Page"),
});
