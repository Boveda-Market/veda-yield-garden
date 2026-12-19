import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/minar-bitcoin-en-casa-vs-boveda")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/minar-bitcoin-en-casa-vs-boveda"),
  component: lazyWithReload(() => import("@/content/blog/minar-bitcoin-en-casa-vs-boveda").then((module) => ({ default: module.Page }))),
});
