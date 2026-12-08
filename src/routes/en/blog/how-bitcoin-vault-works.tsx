import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/how-bitcoin-vault-works")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/como-funciona-boveda-bitcoin"), component: lazyRouteComponent(() => import("@/content/blog/como-funciona-boveda-bitcoin"), "Page"),
});