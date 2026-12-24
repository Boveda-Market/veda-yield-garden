import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/meteora-direct-vs-boveda")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/meteora-directo-vs-boveda", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/meteora-directo-vs-boveda").then((module) => ({ default: module.Page }))),
});
