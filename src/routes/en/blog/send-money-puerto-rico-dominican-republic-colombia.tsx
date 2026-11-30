import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/enviar-dinero-puerto-rico-republica-dominicana-colombia";

export const Route = createFileRoute("/en/blog/send-money-puerto-rico-dominican-republic-colombia")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia"), component: Page,
});
