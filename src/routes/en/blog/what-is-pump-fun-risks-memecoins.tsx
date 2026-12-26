import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-is-pump-fun-risks-memecoins")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/que-es-pump-fun-riesgos-memecoins", { dateModified: "2026-12-26" }),
  component: lazyWithReload(() => import("@/content/blog/que-es-pump-fun-riesgos-memecoins").then((module) => ({ default: module.Page }))),
});
