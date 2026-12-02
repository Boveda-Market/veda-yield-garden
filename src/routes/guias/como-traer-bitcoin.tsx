import { createFileRoute } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";
import { BringBitcoinGuide } from "@/components/bring-bitcoin-guide";

const P = "/guias/como-traer-bitcoin";
export const Route = createFileRoute("/guias/como-traer-bitcoin")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: "Cómo traer Bitcoin a Bóveda Market en 3 pasos", description: "Sí, pero por la red correcta: copia tu dirección, envía desde Coinbase u otra app y ponlo a trabajar en la Bóveda Bitcoin." }), component: BringBitcoinGuide });
