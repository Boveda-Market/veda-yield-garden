import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Clock } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { guideHref } from "@/components/guide-layout";
import { WITHDRAW_BRANDS, WITHDRAW_ORDER, type WithdrawOption } from "@/lib/withdraw-brands";

const tint = (color: string) => ({ "--svc": color } as CSSProperties);
function tag(o: WithdrawOption, t: (s: string) => string) {
  if (o === "bank") return t("Banco");
  if (o === "revolut" || o === "strike") return t("Solo guía");
  return WITHDRAW_BRANDS[o].coin === "USDC" ? t("Dólares") : WITHDRAW_BRANDS[o].coin;
}

/** Brand-tinted tile grid: each service keeps its own logo and color so people recognise where money goes. */
export function WithdrawPicker({ onPick, disabled }: { onPick: (o: WithdrawOption) => void; disabled?: boolean }) {
  const { t } = useI18n();
  return <div role="list" aria-label={t("Destino")} className="grid grid-cols-3 gap-2">
    {WITHDRAW_ORDER.map((o) => { const b = WITHDRAW_BRANDS[o]; return <button role="listitem" key={o} type="button" disabled={disabled} onClick={() => onPick(o)} style={tint(b.color)}
      className="grid min-w-0 justify-items-center gap-1 rounded-xl border border-border bg-card px-1 py-2.5 text-center transition hover:border-(--svc) focus-visible:outline-2 focus-visible:outline-(--svc) disabled:opacity-50">
      <img src={b.logo} alt="" width={32} height={32} className="size-8 rounded-lg ring-1 ring-border" />
      <span className="line-clamp-2 w-full text-xs font-semibold leading-tight">{o === "billetera" ? t("Billetera externa") : b.name}</span>
      <span className="rounded-full bg-[color-mix(in_oklab,var(--svc)_14%,transparent)] px-1.5 text-[10px] font-medium leading-4 text-muted-foreground">{tag(o, t)}</span>
    </button>; })}
  </div>;
}

/** Selected service header in its brand color: what arrives, on which network, rough timing and its guide. */
export function WithdrawBrandHeader({ option, onChange, disabled }: { option: WithdrawOption; onChange: () => void; disabled?: boolean }) {
  const { t, lang } = useI18n();
  const b = WITHDRAW_BRANDS[option];
  const guide: Parameters<typeof guideHref>[0] | null = option === "bank" ? null : option === "cashapp" ? "/guias/retirar-cash-app-bitcoin" : (`/guias/retirar-${option}` as Parameters<typeof guideHref>[0]);
  const guideOnly = option === "revolut" || option === "strike";
  return <div style={tint(b.color)} className="grid gap-2 rounded-xl border-2 border-(--svc) bg-[color-mix(in_oklab,var(--svc)_8%,var(--card))] p-3">
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
      <img src={b.logo} alt="" width={40} height={40} className="size-10 rounded-xl ring-1 ring-border" />
      <div className="min-w-0"><p className="truncate font-semibold">{option === "billetera" ? t("Billetera externa") : b.name}</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock size={12} className="shrink-0" />{t(b.eta)}</p></div>
      <button type="button" onClick={onChange} disabled={disabled} className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium disabled:opacity-50">{t("Cambiar destino")}</button>
    </div>
    {!guideOnly && <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className="rounded-full bg-background px-2 py-0.5"><span className="text-muted-foreground">{t("Moneda")}:</span> <strong>{option === "bank" ? t("Dólares") : b.coin}</strong></span>
      <span className="rounded-full bg-background px-2 py-0.5"><span className="text-muted-foreground">{t("Red")}:</span> <strong>{t(b.network)}</strong></span>
      {guide && <Link to={guideHref(guide, lang)} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 font-medium underline"><BookOpen size={13} />{t("Guía paso a paso")}</Link>}
    </div>}
    {guideOnly && guide && <Link to={guideHref(guide, lang)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium underline"><BookOpen size={13} />{t("Guía paso a paso")}</Link>}
  </div>;
}
