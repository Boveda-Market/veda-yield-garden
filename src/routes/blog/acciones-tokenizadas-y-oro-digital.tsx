import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/acciones-tokenizadas-y-oro-digital")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/acciones-tokenizadas-y-oro-digital", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/acciones-tokenizadas-y-oro-digital").then((module) => ({ default: module.Page }))),
});
