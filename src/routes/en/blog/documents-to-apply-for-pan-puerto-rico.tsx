import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/documentos-para-solicitar-pan-puerto-rico";

export const Route = createFileRoute("/en/blog/documents-to-apply-for-pan-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/documentos-para-solicitar-pan-puerto-rico"), component: Page,
});
