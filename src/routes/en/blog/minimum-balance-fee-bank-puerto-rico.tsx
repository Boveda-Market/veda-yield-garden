import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/cargo-balance-minimo-banco-puerto-rico";

export const Route = createFileRoute("/en/blog/minimum-balance-fee-bank-puerto-rico")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/cargo-balance-minimo-banco-puerto-rico"), component: Page,
});
