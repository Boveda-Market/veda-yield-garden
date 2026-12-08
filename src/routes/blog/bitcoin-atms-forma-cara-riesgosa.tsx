import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/bitcoin-atms-forma-cara-riesgosa";
export const Route = createFileRoute("/blog/bitcoin-atms-forma-cara-riesgosa")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-atms-forma-cara-riesgosa"), "Page") });
