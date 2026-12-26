import { createFileRoute } from "@tanstack/react-router";
import { BusinessReserveHome } from "@/components/home-business-reserve";
import { businessReserveHead } from "@/lib/business-reserve-head";

export const Route = createFileRoute("/alcancia-digital")({
  staticData: { sitemap: true },
  head: () => businessReserveHead("piggy", "es"),
  component: () => <BusinessReserveHome page="piggy" />,
});
