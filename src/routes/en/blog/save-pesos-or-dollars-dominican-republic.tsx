import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-pesos-o-dolares-republica-dominicana";

export const Route = createFileRoute("/en/blog/save-pesos-or-dollars-dominican-republic")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-pesos-o-dolares-republica-dominicana"), component: Page,
});
