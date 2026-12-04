import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/generar-intereses-con-bitcoin";

export const Route = createFileRoute("/en/blog/earn-interest-on-bitcoin")({ staticData: { sitemap: true }, head: () => postHead("en", "/blog/generar-intereses-con-bitcoin"), component: Page });
