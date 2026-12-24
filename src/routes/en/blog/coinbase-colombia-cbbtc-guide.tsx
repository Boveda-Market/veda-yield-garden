import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/coinbase-colombia-cbbtc-guide")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/coinbase-colombia-guia-boveda-bitcoin", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/coinbase-colombia-guia-boveda-bitcoin").then((module) => ({ default: module.Page }))),
});
