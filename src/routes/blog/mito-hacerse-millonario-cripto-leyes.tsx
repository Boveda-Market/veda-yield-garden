import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/mito-hacerse-millonario-cripto-leyes";
export const Route = createFileRoute("/blog/mito-hacerse-millonario-cripto-leyes")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/mito-hacerse-millonario-cripto-leyes"), "Page"),
});
