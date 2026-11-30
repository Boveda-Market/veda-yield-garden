import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-piden-para-un-prestamo-rapido-puerto-rico";

export const Route = createFileRoute("/en/blog/quick-loan-requirements-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-piden-para-un-prestamo-rapido-puerto-rico"), component: Page,
});
