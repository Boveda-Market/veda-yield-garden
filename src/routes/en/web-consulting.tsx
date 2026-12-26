import { createFileRoute } from "@tanstack/react-router";
import { WebConsultingHome } from "@/components/home-web-consulting";
import { webConsultingHead } from "@/lib/web-consulting-head";

export const Route = createFileRoute("/en/web-consulting")({
  staticData: { sitemap: true },
  head: () => webConsultingHead("en"),
  component: WebConsultingHome,
});
