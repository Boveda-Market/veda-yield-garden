import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cuanto-pierden-tus-ahorros-por-inflacion";

export const Route = createFileRoute("/en/blog/how-much-savings-lose-to-inflation")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cuanto-pierden-tus-ahorros-por-inflacion"), component: Page,
});
