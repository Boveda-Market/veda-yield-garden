import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/tokenized-stocks-and-gold-explained")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/acciones-tokenizadas-y-oro-digital", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/acciones-tokenizadas-y-oro-digital").then((module) => ({ default: module.Page }))),
});
