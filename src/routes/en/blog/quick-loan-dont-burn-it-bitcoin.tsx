import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/quick-loan-dont-burn-it-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/prestamo-rapido-no-lo-quemes-bitcoin"), component: lazyRouteComponent(() => import("@/content/blog/prestamo-rapido-no-lo-quemes-bitcoin"), "Page") });
