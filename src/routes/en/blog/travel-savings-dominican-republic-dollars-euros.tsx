import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/ahorrar-viaje-republica-dominicana-dolares-euros";

export const Route = createFileRoute("/en/blog/travel-savings-dominican-republic-dollars-euros")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/ahorrar-viaje-republica-dominicana-dolares-euros"), component: Page,
});
