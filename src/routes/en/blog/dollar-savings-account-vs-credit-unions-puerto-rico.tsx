import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/dollar-savings-account-vs-credit-unions-puerto-rico")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico"), component: lazyRouteComponent(() => import("@/content/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico"), "Page") });
