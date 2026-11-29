import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/comprar-casa-puerto-rico";

export const Route = createFileRoute("/en/blog/home-buying-assistance-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/comprar-casa-puerto-rico"), component: Page,
});
