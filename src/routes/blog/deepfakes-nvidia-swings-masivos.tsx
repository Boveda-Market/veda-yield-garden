import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

const P = "/blog/deepfakes-nvidia-swings-masivos";
export const Route = createFileRoute("/blog/deepfakes-nvidia-swings-masivos")({ staticData: { sitemap: true }, head: () => postHead("es", P), component: lazyRouteComponent(() => import("@/content/blog/deepfakes-nvidia-swings-masivos"), "Page") });
