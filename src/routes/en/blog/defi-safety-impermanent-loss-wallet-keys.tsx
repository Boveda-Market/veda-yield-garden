import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
export const Route = createFileRoute("/en/blog/defi-safety-impermanent-loss-wallet-keys")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/seguridad-defi-perdida-impermanente-llaves", { dateModified: "2026-12-24" }), component: lazyRouteComponent(() => import("@/content/blog/seguridad-defi-perdida-impermanente-llaves"), "Page") });
