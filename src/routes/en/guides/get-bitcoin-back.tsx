import { createFileRoute } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";
import { ExitBitcoinGuide } from "@/components/exit-bitcoin-guide";

export const Route = createFileRoute("/en/guides/get-bitcoin-back")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/salir-y-recuperar-bitcoin"), component: ExitBitcoinGuide });
