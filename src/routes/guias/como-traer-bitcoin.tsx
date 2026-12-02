import { createFileRoute } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";
import { BringBitcoinGuide } from "@/components/bring-bitcoin-guide";

const P = "/guias/como-traer-bitcoin";
export const Route = createFileRoute("/guias/como-traer-bitcoin")({ staticData: { sitemap: true }, head: () => guideHead({ path: P, title: "Cómo traer Bitcoin a Bóveda Market en 2 pasos", description: "Guía rápida con Sofía: copia tu dirección y envía desde Coinbase u otra app por la red correcta, sin perder tus monedas." }), component: BringBitcoinGuide });
