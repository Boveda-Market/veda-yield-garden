import { createFileRoute } from "@tanstack/react-router";
import { heroIndex } from "@/lib/hero-variants";
import { homeVariantHead } from "@/lib/home-variant-head";
import { Landing } from "../index";

export const Route = createFileRoute("/en/your-interest")({ staticData: { sitemap: true },
  head: () => homeVariantHead({ path: "/en/your-interest", title: "Save in Bitcoin and the interest is yours | Bóveda Market", description: "Your Bitcoin Vault collects market fees and the interest goes to your own wallet. Start with digital dollars and withdraw anytime.", lang: "en", alternates: { es: "/intereses-tuyos", en: "/en/your-interest" } }),
  component: () => <Landing variant={heroIndex("intereses-tuyos")} />,
});
