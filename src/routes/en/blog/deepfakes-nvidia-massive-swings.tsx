import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";

export const Route = createFileRoute("/en/blog/deepfakes-nvidia-massive-swings")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/deepfakes-nvidia-swings-masivos"), component: lazyRouteComponent(() => import("@/content/blog/deepfakes-nvidia-swings-masivos"), "Page") });
