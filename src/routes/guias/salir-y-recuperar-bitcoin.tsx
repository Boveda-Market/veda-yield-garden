import { createFileRoute } from "@tanstack/react-router";
import { guideHead } from "@/components/guide-layout";
import { ExitBitcoinGuide, EXIT_DESC, EXIT_TITLE } from "@/components/exit-bitcoin-guide";

export const Route = createFileRoute("/guias/salir-y-recuperar-bitcoin")({ staticData: { sitemap: true }, head: () => guideHead({ path: "/guias/salir-y-recuperar-bitcoin", title: EXIT_TITLE, description: EXIT_DESC }), component: ExitBitcoinGuide });
