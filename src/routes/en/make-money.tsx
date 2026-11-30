import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/make-money")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/make-money", title: "Earn money every day from the crypto market | Bóveda Market", description: "Deposit from your phone, collect fees from every market buy and sell and receive your earnings in dollars. Withdraw anytime.", lang: "en", alternates: { es: "/gana-dinero", en: "/en/make-money" } }),
  component: () => <Landing variant={heroIndex("gana-dinero")} />,
});
