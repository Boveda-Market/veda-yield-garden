import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-atms-expensive-risky")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-atms-forma-cara-riesgosa", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-atms-forma-cara-riesgosa"), "Page") });
