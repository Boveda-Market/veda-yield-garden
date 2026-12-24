import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/blog/holdear-o-proveer-liquidez")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/holdear-o-proveer-liquidez", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/holdear-o-proveer-liquidez").then((module) => ({ default: module.Page }))),
});