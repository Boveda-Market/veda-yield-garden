import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/staking-vs-liquidez")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/staking-vs-liquidez", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/staking-vs-liquidez").then((module) => ({ default: module.Page }))),
});
