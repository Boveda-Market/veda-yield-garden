import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/what-happens-to-my-money-if-boveda-disappears")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/que-pasa-con-mi-dinero-si-boveda-desaparece"), "Page"),
});
