import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/que-pasa-con-mi-dinero-si-boveda-desaparece";

export const Route = createFileRoute("/en/blog/what-happens-to-my-money-if-boveda-disappears")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece"), component: Page,
});
