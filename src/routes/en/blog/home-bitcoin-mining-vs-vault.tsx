import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/home-bitcoin-mining-vs-vault")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/minar-bitcoin-en-casa-vs-boveda"),
  component: lazyWithReload(() => import("@/content/blog/minar-bitcoin-en-casa-vs-boveda").then((module) => ({ default: module.Page }))),
});
