import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/seguridad-defi-perdida-impermanente-llaves";
export const Route = createFileRoute("/blog/seguridad-defi-perdida-impermanente-llaves")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/seguridad-defi-perdida-impermanente-llaves"), "Page") });
