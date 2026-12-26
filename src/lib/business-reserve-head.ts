import { homeVariantHead } from "./home-variant-head";

type Kind = "parachute" | "piggy";
export const RESERVE_PATHS = {
  parachute: { es: "/paracaidas-financiero", en: "/en/financial-parachute" },
  piggy: { es: "/alcancia-digital", en: "/en/digital-piggy-bank" },
} as const;
const META = {
  parachute: {
    es: { title: "Paracaídas financiero y tesorería | Bóveda Market", description: "Diseña una reserva estratégica para complementar el flujo de caja de tu negocio. Consultoría Web3, separación de fondos y autocustodia con criterio." },
    en: { title: "Business Emergency Fund & Treasury | Bóveda Market", description: "Design a strategic reserve to complement your business cash flow. Web3 consulting, separate operating funds and thoughtful self-custody planning." },
  },
  piggy: {
    es: { title: "Alcancía digital en USDC y autocustodia | Bóveda Market", description: "Dale un propósito a tu reserva en dólares digitales (USDC). Descubre la alcancía digital, la autocustodia y cómo separar reserva y operación." },
    en: { title: "Digital Piggy Bank & USDC Self-Custody | Bóveda Market", description: "Give your digital-dollar reserve a purpose. Explore a USDC digital piggy bank, self-custody and the difference between reserve and operating funds." },
  },
} as const;
export function businessReserveHead(page: Kind, lang: "es" | "en") {
  const paths = RESERVE_PATHS[page];
  const head = homeVariantHead({ path: paths[lang], ...META[page][lang], lang, alternates: paths, shareImage: false });
  return { ...head, meta: [...head.meta, { name: "twitter:card", content: "summary_large_image" }] };
}
