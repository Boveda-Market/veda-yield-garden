import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/cash-app-transfer-fee-to-bank")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/comision-transferir-cash-app-al-banco"), component: lazyRouteComponent(() => import("@/content/blog/comision-transferir-cash-app-al-banco"), "Page"),
});
