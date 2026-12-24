import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/gift-a-vault-bitcoin-experience")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/regalar-una-boveda-experiencia-bitcoin", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/regalar-una-boveda-experiencia-bitcoin").then((module) => ({ default: module.Page }))),
});
