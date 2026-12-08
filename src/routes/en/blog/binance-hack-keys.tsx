import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/binance-hack-keys")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/hackeo-binance-llaves"), component: lazyRouteComponent(() => import("@/content/blog/hackeo-binance-llaves"), "Page") });
