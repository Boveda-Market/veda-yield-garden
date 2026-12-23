import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { Dialog, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useT } from "@/lib/i18n";

/** Read-only explanation beside the vault funding reserve; never authorizes a move. */
export function OperationsReserveHelp() {
  const t = useT();
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => setOpen(true)} aria-label={`${t("Reserva de operaciones")}. ${t("¿Qué significa?")}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-left text-muted-foreground underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {t("Reserva de operaciones")}<HelpCircle size={14} className="shrink-0" aria-hidden />
    </button>
    <Dialog open={open} onOpenChange={setOpen}><ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogTitle className="pr-10 font-display text-lg">{t("Reserva de operaciones")}</DialogTitle>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("¿Qué significa?")}</p>
      <DialogDescription className="text-base leading-7 text-foreground">{t("Es SOL, la moneda que se usa para abrir y operar tu bóveda. Una parte se aparta como garantía y vuelve a tu billetera al cerrar la bóveda; otra cubre pequeños gastos de operaciones que no se devuelven.")}</DialogDescription>
      <p className="text-sm leading-6 text-muted-foreground">{t("Solo recargas lo que falta. Si ya tienes suficiente reserva, no pagas nada. El precio incluye su valor de mercado y un cargo de servicio de Bóveda Market.")}</p>
    </ActionSheetContent></Dialog>
  </>;
}