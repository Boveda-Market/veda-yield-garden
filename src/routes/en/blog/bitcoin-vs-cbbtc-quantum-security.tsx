import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-vs-cbbtc-quantum-security")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/bitcoin-vs-cbbtc-seguridad-cuantica", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/bitcoin-vs-cbbtc-seguridad-cuantica"), "Page") });
