import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/acciones-etf-o-cuenta-de-ahorro";

export const Route = createFileRoute("/en/blog/stocks-etfs-or-a-savings-account")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/acciones-etf-o-cuenta-de-ahorro"), component: Page,
});
