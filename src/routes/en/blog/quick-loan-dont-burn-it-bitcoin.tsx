import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/prestamo-rapido-no-lo-quemes-bitcoin";

export const Route = createFileRoute("/en/blog/quick-loan-dont-burn-it-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/prestamo-rapido-no-lo-quemes-bitcoin"), component: Page });
