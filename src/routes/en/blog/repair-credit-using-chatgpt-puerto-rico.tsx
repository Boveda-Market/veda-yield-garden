import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/repair-credit-using-chatgpt-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/como-reparar-credito-usando-chatgpt-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/como-reparar-credito-usando-chatgpt-puerto-rico"), "Page"),
});
