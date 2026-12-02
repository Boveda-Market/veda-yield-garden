import { createFileRoute } from "@tanstack/react-router";
import { postHead } from "@/components/blog-layout";
import { Page } from "../../blog/comision-transferir-cash-app-al-banco";

export const Route = createFileRoute("/en/blog/cash-app-transfer-fee-to-bank")({
  staticData: { sitemap: true }, head: () => postHead("en", "/blog/comision-transferir-cash-app-al-banco"), component: Page,
});
