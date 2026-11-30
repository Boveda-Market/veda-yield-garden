import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/app-dinero-facil-tareas-o-ahorros";

export const Route = createFileRoute("/en/blog/easy-money-app-tasks-or-savings")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/app-dinero-facil-tareas-o-ahorros"), component: Page,
});
