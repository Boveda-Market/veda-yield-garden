import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/mito-hacerse-millonario-cripto-leyes";

export const Route = createFileRoute("/en/blog/myth-getting-rich-overnight-crypto-laws")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/mito-hacerse-millonario-cripto-leyes"), component: Page,
});