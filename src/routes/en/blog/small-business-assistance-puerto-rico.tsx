import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ayudas-pequenos-negocios";

export const Route = createFileRoute("/en/blog/small-business-assistance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ayudas-pequenos-negocios"), component: Page,
});
