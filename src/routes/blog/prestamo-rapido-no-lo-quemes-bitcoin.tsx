import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/prestamo-rapido-no-lo-quemes-bitcoin";
export const Route = createFileRoute("/blog/prestamo-rapido-no-lo-quemes-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/prestamo-rapido-no-lo-quemes-bitcoin"), "Page") });
