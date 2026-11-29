import { Layers, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TokenIcon } from "@/components/token-icon";
import { StrategyMarket } from "@/components/strategy-market";
import { useT } from "@/lib/i18n";
import { STRATEGY_LIVE_ENABLED } from "@/lib/strategies";

export function StrategyCard({ onOpen }: { onOpen: () => void }) {
  const t = useT();
  return <article data-tour="strategy" className="mb-4 rounded-lg border border-primary/30 bg-card p-4">
    <div className="flex items-center gap-2 text-[10px] font-semibold uppercase text-muted-foreground"><Layers size={13} />{t("Estrategia combinada")}</div>
    <div className="mt-2 flex items-center gap-2"><TokenIcon symbol="BTC" size={28} /><TokenIcon symbol="TRUMP" size={28} /><h2 className="min-w-0 flex-1 font-display text-lg font-bold">Bitcoin + TRUMP</h2><span className="text-sm font-bold text-primary">50/50</span></div>
    <p className="mt-2 text-xs leading-5 text-muted-foreground">{t("Reparte tus dólares digitales (USDC) entre las estrategias Bitcoin y TRUMP, a partes iguales.")}</p>
    <StrategyMarket />
    <Button className="mt-2 h-11 w-full font-bold" onClick={onOpen}>{t(STRATEGY_LIVE_ENABLED ? "Activar estrategia" : "Ver reparto")}<ArrowUpRight size={17} /></Button>
  </article>;
}
