import { createFileRoute } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";
import { Page } from "../../guias/recuperar-fondos-sin-la-app";

export const Route = createFileRoute("/en/guides/recover-funds-without-the-app")({
  staticData: { sitemap: true }, head: () => guideHeadEn("/guias/recuperar-fondos-sin-la-app"), component: Page,
});
