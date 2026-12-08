import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";

export const Route = createFileRoute("/en/guides/add-dollars-with-coinbase")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/recargar-con-coinbase"), component: lazyRouteComponent(() => import("@/content/guias/recargar-con-coinbase"), "Page") });
