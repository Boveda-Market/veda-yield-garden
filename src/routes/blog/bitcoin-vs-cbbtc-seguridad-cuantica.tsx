import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/bitcoin-vs-cbbtc-seguridad-cuantica";
export const Route = createFileRoute("/blog/bitcoin-vs-cbbtc-seguridad-cuantica")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-vs-cbbtc-seguridad-cuantica"), "Page") });
