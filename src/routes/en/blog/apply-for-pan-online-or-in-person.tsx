import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/solicitar-pan-en-linea-o-en-oficina";

export const Route = createFileRoute("/en/blog/apply-for-pan-online-or-in-person")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/solicitar-pan-en-linea-o-en-oficina"), component: Page,
});
