import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/earning-free-money-myths-vs-real-reserve")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/ganar-dinero-gratis-mito-vs-reserva-propia", { dateModified: "2026-12-26" }),
  component: lazyWithReload(() => import("@/content/blog/ganar-dinero-gratis-mito-vs-reserva-propia").then((module) => ({ default: module.Page }))),
});