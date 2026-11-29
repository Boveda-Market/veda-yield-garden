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

/** Returning users (strategy open now or opened before) get this standout two-column button inside the vault grid instead of the big intro card. */
export function StrategyPill({ active, onOpen }: { active: boolean; onOpen: () => void }) {
  const t = useT();
  return <button type="button" data-tour="strategy" onClick={onOpen} className={`col-span-2 rounded-2xl bg-[linear-gradient(135deg,#f7931a,#caa75e,#b91c1c)] p-[2px] text-left shadow-lg transition active:scale-95 sm:col-span-3 lg:col-span-4 ${active ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}>
    <span className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-[14px] bg-card px-3 py-3">
      <span className="flex shrink-0 -space-x-2"><TokenIcon symbol="BTC" size={26} /><TokenIcon symbol="TRUMP" size={26} /></span>
      <span className="min-w-0"><span className="block truncate font-display text-base font-extrabold leading-tight">{t("Estrategia Bitcoin + TRUMP")}</span><span className="block truncate text-[11px] text-muted-foreground">{active ? t("Añade dólares a tu misma estrategia") : t("Vuelve a activarla en un toque")}</span></span>
      {active ? <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2 py-1 text-[11px] font-bold text-primary"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live motion-reduce:animate-none" />{t("Activa")}</span> : <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[11px] font-bold">{t("Activar")}</span>}
    </span>
  </button>;
}
