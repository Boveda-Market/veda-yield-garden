import { Check, X } from "lucide-react";
import { useT } from "@/lib/i18n";

/** Segments represent actual stages, never elapsed time or estimated percentages. */
export function DepositProgress({ stage, text, steps: custom, label }: { stage: number; text: string; steps?: string[]; label?: string }) {
  const t = useT();
  const steps = custom ?? [t("Preparar"), t("Autorizar"), t("Confirmar")];
  return <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
    <div className="mb-3 flex items-start justify-between gap-3">
      <p role="status" aria-live="polite" className="min-w-0 text-sm font-semibold">{text}</p>
      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">{stage} / {steps.length}</span>
    </div>
    <ol aria-label={label ?? t("Progreso del depósito")} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((label, i) => {
        const done = i + 1 < stage, active = i + 1 === stage;
        return <li key={label} aria-current={active ? "step" : undefined}>
          <div aria-hidden="true" className={`relative h-2 overflow-hidden rounded-full ${done ? "bg-primary" : active ? "bg-primary/40 wait-bar" : "bg-primary/10"}`} />
          <span className={`mt-2 flex items-center gap-1 text-[10px] font-medium ${active || done ? "text-primary" : "text-muted-foreground"}`}>
            {done && <Check aria-hidden="true" size={12} className="shrink-0" />}{label}
          </span>
        </li>;
      })}
    </ol>
  </div>;
}

/** One presentation for the Coinbase continuation, from initial checks to execution. */
export function FundedDepositProgress({ stage = 1, text, adding = false, onClose }: { stage?: number; text?: string; adding?: boolean; onClose?: (() => void) | undefined }) {
  const t = useT();
  return <div className="grid w-full max-w-md gap-4">
    <div className="relative">
      <h2 className={`text-center font-display text-2xl font-bold ${onClose ? "px-11" : ""}`}>{adding ? t("Añadiendo fondos a tu bóveda…") : t("Preparando tu bóveda…")}</h2>
      {onClose && <button type="button" aria-label={t("Cerrar")} onClick={onClose} className="absolute -right-1 -top-1 grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X size={18} aria-hidden /></button>}
    </div>
    <DepositProgress stage={stage} steps={[t("Recibiendo tus USDC"), adding ? t("Verificando tu reserva") : t("Activando tu reserva"), adding ? t("Añadiendo tu depósito") : t("Abriendo tu bóveda"), t("Listo")]} text={text ?? t("Preparando tu depósito…")} />
    <p className="text-center text-sm text-muted-foreground">{t(onClose ? "Esta operación puede tardar unos minutos. Tu depósito ya fue enviado; puedes cerrar esta ventana." : "Esto puede tardar unos minutos. No cierres esta ventana.")}</p>
  </div>;
}
