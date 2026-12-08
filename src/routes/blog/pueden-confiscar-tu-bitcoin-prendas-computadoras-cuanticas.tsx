import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas";
export const Route = createFileRoute("/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas"), "Page") });
