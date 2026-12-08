import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/is-trump-offering-5000-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/trump-ofrece-5000-dolares"), component: lazyRouteComponent(() => import("@/content/blog/trump-ofrece-5000-dolares"), "Page"),
});
