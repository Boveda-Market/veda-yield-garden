import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales";

export const Route = createFileRoute("/en/blog/cheapest-way-to-send-money-family-digital-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales"), component: Page,
});
