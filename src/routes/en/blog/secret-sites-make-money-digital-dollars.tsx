import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/secret-sites-make-money-digital-dollars")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/sitios-secretos-dinero-dolares-digitales"), component: lazyRouteComponent(() => import("@/content/blog/sitios-secretos-dinero-dolares-digitales"), "Page") });
