import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/recover-funds-without-the-app")({
  staticData: { sitemap: true }, head: () => guideHeadEn("/guias/recuperar-fondos-sin-la-app"), component: lazyRouteComponent(() => import("@/content/guias/recuperar-fondos-sin-la-app"), "Page"),
});
