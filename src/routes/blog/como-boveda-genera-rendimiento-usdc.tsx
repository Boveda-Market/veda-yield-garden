import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/blog/como-boveda-genera-rendimiento-usdc")({
  staticData: { sitemap: true },
  head: () => postHead("es", "/blog/como-boveda-genera-rendimiento-usdc", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/como-boveda-genera-rendimiento-usdc").then((module) => ({ default: module.Page }))),
});
