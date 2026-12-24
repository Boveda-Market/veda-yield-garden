import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/crypto-lending-vs-liquidity")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/prestar-cripto-vs-liquidez", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/prestar-cripto-vs-liquidez").then((module) => ({ default: module.Page }))),
});
