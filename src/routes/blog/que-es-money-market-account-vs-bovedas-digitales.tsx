import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
const P = "/blog/que-es-money-market-account-vs-bovedas-digitales";
export const Route = createFileRoute("/blog/que-es-money-market-account-vs-bovedas-digitales")({ staticData: { sitemap: true }, head: () => postHead("es", P, { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/que-es-money-market-account-vs-bovedas-digitales"), "Page") });
