import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/senales-estafa-prestamo-puerto-rico";

export const Route = createFileRoute("/en/blog/loan-scam-warning-signs-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/senales-estafa-prestamo-puerto-rico"), component: Page,
});
