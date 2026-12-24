import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/staking-vs-liquidity")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/staking-vs-liquidez", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/staking-vs-liquidez").then((module) => ({ default: module.Page }))),
});
