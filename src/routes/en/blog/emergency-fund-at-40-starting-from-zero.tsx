import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/fondo-de-emergencia-a-los-40-empezar-de-cero";

export const Route = createFileRoute("/en/blog/emergency-fund-at-40-starting-from-zero")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/fondo-de-emergencia-a-los-40-empezar-de-cero"), component: Page,
});
