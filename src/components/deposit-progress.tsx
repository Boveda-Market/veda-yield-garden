import { Check } from "lucide-react";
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
          <div aria-hidden="true" className={`h-2 overflow-hidden rounded-full ${done ? "bg-primary" : active ? "bg-primary/60 motion-safe:animate-pulse" : "bg-primary/10"}`} />
          <span className={`mt-2 flex items-center gap-1 text-[10px] font-medium ${active || done ? "text-primary" : "text-muted-foreground"}`}>
            {done && <Check aria-hidden="true" size={12} className="shrink-0" />}{label}
          </span>
        </li>;
      })}
    </ol>
  </div>;
}