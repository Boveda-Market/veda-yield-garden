import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/guardar-llave-privada-en-papel")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/guardar-llave-privada-en-papel", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/guardar-llave-privada-en-papel").then((module) => ({ default: module.Page }))),
});
