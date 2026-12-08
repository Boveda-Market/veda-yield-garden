import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/minimum-balance-fee-bank-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cargo-balance-minimo-banco-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/cargo-balance-minimo-banco-puerto-rico"), "Page"),
});
