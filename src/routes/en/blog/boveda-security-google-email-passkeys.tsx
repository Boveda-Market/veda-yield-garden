import { createFileRoute } from "@tanstack/react-router";
import { lazyWithReload } from "@/lib/lazy-reload";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/boveda-security-google-email-passkeys")({
  staticData: { sitemap: true },
  head: () => postHead("en", "/blog/seguridad-boveda-google-email-passkeys", { dateModified: "2026-12-24" }),
  component: lazyWithReload(() => import("@/content/blog/seguridad-boveda-google-email-passkeys").then((module) => ({ default: module.Page }))),
});