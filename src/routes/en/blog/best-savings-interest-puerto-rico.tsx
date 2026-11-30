import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/mejores-intereses-ahorro-puerto-rico";

export const Route = createFileRoute("/en/blog/best-savings-interest-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/mejores-intereses-ahorro-puerto-rico"), component: Page,
});
