import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico";

export const Route = createFileRoute("/en/blog/goodbye-cash-puerto-rico-penny-law")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico"), component: Page,
});
