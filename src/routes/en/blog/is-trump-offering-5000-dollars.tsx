import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/trump-ofrece-5000-dolares";

export const Route = createFileRoute("/en/blog/is-trump-offering-5000-dollars")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/trump-ofrece-5000-dolares"), component: Page,
});
