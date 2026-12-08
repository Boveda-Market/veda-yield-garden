import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/myth-getting-rich-overnight-crypto-laws")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/mito-hacerse-millonario-cripto-leyes"), component: lazyRouteComponent(() => import("@/content/blog/mito-hacerse-millonario-cripto-leyes"), "Page"),
});