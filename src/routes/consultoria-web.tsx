import { createFileRoute } from "@tanstack/react-router";
import { WebConsultingHome } from "@/components/home-web-consulting";
import { webConsultingHead } from "@/lib/web-consulting-head";

export const Route = createFileRoute("/consultoria-web")({
  staticData: { sitemap: true },
  head: () => webConsultingHead("es"),
  component: WebConsultingHome,
});
