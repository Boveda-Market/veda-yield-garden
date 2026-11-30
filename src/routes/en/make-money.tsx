import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/make-money")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/make-money", title: "Earn interest in dollars without trading | Bóveda Market", description: "Earn variable interest with digital dollars in public crypto-market vaults. Automated management from your phone, without custody. You can lose capital.", lang: "en", alternates: { es: "/gana-dinero", en: "/en/make-money" } }),
  component: () => <Landing variant={heroIndex("gana-dinero")} />,
});
