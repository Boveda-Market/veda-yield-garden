import { createFileRoute } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";
import { BringBitcoinGuide } from "@/components/bring-bitcoin-guide";

export const Route = createFileRoute("/en/guides/how-to-bring-bitcoin")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/como-traer-bitcoin"), component: BringBitcoinGuide });
