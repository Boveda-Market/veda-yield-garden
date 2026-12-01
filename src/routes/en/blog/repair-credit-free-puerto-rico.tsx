import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/reparar-credito-gratis-puerto-rico";

export const Route = createFileRoute("/en/blog/repair-credit-free-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/reparar-credito-gratis-puerto-rico"), component: Page,
});
