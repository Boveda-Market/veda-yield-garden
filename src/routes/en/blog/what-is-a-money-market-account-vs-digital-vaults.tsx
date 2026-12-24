import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/what-is-a-money-market-account-vs-digital-vaults")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-money-market-account-vs-bovedas-digitales", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/que-es-money-market-account-vs-bovedas-digitales"), "Page") });
