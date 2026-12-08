import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/bitcoin-privacy-35-cents")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/privacidad-bitcoin-35-centavos"), component: lazyRouteComponent(() => import("@/content/blog/privacidad-bitcoin-35-centavos"), "Page") });
