import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/can-bitcoin-be-confiscated-seized-jewelry-quantum-computers")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas"), component: lazyRouteComponent(() => import("@/content/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas"), "Page") });
