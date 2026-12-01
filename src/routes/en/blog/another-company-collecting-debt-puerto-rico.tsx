import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/te-cobra-otra-compania-puerto-rico";

export const Route = createFileRoute("/en/blog/another-company-collecting-debt-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/te-cobra-otra-compania-puerto-rico"), component: Page,
});
