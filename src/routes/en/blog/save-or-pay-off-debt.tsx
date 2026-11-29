import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-o-pagar-deudas";

export const Route = createFileRoute("/en/blog/save-or-pay-off-debt")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-o-pagar-deudas"), component: Page,
});
