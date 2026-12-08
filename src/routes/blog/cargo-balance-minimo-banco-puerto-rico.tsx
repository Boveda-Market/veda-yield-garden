import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/cargo-balance-minimo-banco-puerto-rico";
export const Route = createFileRoute("/blog/cargo-balance-minimo-banco-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/cargo-balance-minimo-banco-puerto-rico"), "Page"),
});
