import { createFileRoute } from "@tanstack/react-router";
import { BusinessReserveHome } from "@/components/home-business-reserve";
import { businessReserveHead } from "@/lib/business-reserve-head";

export const Route = createFileRoute("/en/financial-parachute")({
  staticData: { sitemap: true },
  head: () => businessReserveHead("parachute", "en"),
  component: () => <BusinessReserveHome page="parachute" />,
});
