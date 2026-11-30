import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/app-seguro-depositos-puerto-rico";

export const Route = createFileRoute("/en/blog/app-deposit-insurance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/app-seguro-depositos-puerto-rico"), component: Page,
});
