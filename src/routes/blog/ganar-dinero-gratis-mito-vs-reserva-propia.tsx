import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/ganar-dinero-gratis-mito-vs-reserva-propia")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/ganar-dinero-gratis-mito-vs-reserva-propia", { dateModified: "2026-12-26" }),
  component: lazyWithReload(() => import("@/content/blog/ganar-dinero-gratis-mito-vs-reserva-propia").then((module) => ({ default: module.Page }))),
});