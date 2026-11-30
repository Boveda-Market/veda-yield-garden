import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-es-el-pan-y-snap-puerto-rico";

export const Route = createFileRoute("/en/blog/what-is-pan-vs-snap-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-es-el-pan-y-snap-puerto-rico"), component: Page,
});
