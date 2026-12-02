import { createFileRoute } from "@tanstack/react-router";
import { guideHeadEn } from "@/components/guide-layout";
import { Page } from "../../guias/bitcoin-cash-app-boveda";
export const Route = createFileRoute("/en/guides/cash-app-bitcoin-to-vault")({ staticData: { sitemap: true }, head: () => guideHeadEn("/guias/bitcoin-cash-app-boveda"), component: Page });
