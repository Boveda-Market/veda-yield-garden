import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/bitcoin-seguro-computadoras-cuanticas";
export const Route = createFileRoute("/blog/bitcoin-seguro-computadoras-cuanticas")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-seguro-computadoras-cuanticas"), "Page") });
