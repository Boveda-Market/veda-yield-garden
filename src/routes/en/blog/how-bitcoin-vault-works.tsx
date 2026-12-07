import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/como-funciona-boveda-bitcoin";

export const Route = createFileRoute("/en/blog/how-bitcoin-vault-works")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/como-funciona-boveda-bitcoin"), component: Page,
});