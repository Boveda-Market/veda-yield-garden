import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/liquidez-fuera-de-rango")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/liquidez-fuera-de-rango", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/liquidez-fuera-de-rango").then((module) => ({ default: module.Page }))),
});