import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeSeoHead } from "@/lib/home-seo";
import { Landing } from "../index";

export const Route = createFileRoute("/en/accessible-reserve")({ staticData: { sitemap: false },
  head: () => homeSeoHead("en"),
  component: () => <Landing variant={heroIndex("reserva-accesible")} />,
});
