import { createFileRoute } from "@tanstack/react-router";
import { BusinessReserveHome } from "@/components/home-business-reserve";
import { businessReserveHead } from "@/lib/business-reserve-head";

export const Route = createFileRoute("/en/digital-piggy-bank")({
  staticData: { sitemap: true },
  head: () => businessReserveHead("piggy", "en"),
  component: () => <BusinessReserveHome page="piggy" />,
});
