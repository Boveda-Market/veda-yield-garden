import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/another-company-collecting-debt-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/te-cobra-otra-compania-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/te-cobra-otra-compania-puerto-rico"), "Page"),
});
