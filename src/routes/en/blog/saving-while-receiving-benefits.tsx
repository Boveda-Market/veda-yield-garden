import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-y-recibir-ayudas";

export const Route = createFileRoute("/en/blog/saving-while-receiving-benefits")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-y-recibir-ayudas"), component: Page,
});
