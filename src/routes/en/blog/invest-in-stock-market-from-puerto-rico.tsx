import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico";

export const Route = createFileRoute("/en/blog/invest-in-stock-market-from-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico"), component: Page,
});
