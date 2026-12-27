import { useState, type ComponentProps } from "react";
import { PredictPaperActive } from "./predict-paper-active";
import { Button } from "./ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel } from "./ui/alert-dialog";
import { Dialog, DialogTrigger, DialogTitle, DialogDescription } from "./ui/dialog";
import { ActionSheetContent } from "./ui/action-sheet";
import { useT } from "@/lib/i18n";

type Props = ComponentProps<typeof PredictPaperActive> & {
  window: "5m" | "15m" | "4h" | null;
  onWindow: (window: "5m" | "15m" | "4h" | null) => void;
  count: number | null; loading: boolean; hasMore: boolean; loadingMore: boolean;
  onMore: () => void; onClear: () => Promise<unknown>; clearing: boolean;
};

/** Cleaning cards is separate from the automatic switch and every financial counter. */
export function PredictPaperCards({ window, onWindow, count, loading, hasMore, loadingMore, onMore, onClear, clearing, ...cards }: Props) {
  const t = useT();
  const [confirm, setConfirm] = useState(false), [failed, setFailed] = useState(false);
  const open = cards.plays.filter((p) => p.state === "open");
  const finished = cards.plays.filter((p) => p.state !== "open" && (!window || p.window === window));
  const clear = async () => {
    setFailed(false);
    try { await onClear(); setConfirm(false); } catch { setFailed(true); }
  };
  return <>
    <section aria-label={t("Pruebas en curso")} className="mt-3 border-t border-border pt-3">
      <h4 className="text-sm font-semibold">{t("En curso")} <span className="text-muted-foreground">({open.length})</span></h4>
      {open.length ? <PredictPaperActive {...cards} plays={open} /> : <p className="mt-2 text-xs text-muted-foreground">{t("No hay pruebas en curso.")}</p>}
    </section>
    <Dialog>
      <DialogTrigger asChild><Button type="button" variant="outline" className="mt-4 min-h-11 w-full justify-between"><span>{t("Ver tarjetas terminadas")}</span><span className="tabular-nums text-muted-foreground">{count !== null ? count : "—"} ›</span></Button></DialogTrigger>
      <ActionSheetContent closeLabel={t("Cerrar")} className="max-w-2xl">
        <DialogTitle>{t("Pruebas terminadas")}</DialogTitle>
        <DialogDescription>{t("Revisa el desglose, filtra por duración o limpia las tarjetas. Cerrar este panel no borra resultados.")}</DialogDescription>
        <section aria-label={t("Pruebas terminadas")}>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h4 className="text-sm font-semibold">{t("Terminadas")} {count !== null && <span className="text-muted-foreground">({count})</span>}</h4>
        <Button type="button" variant="outline" size="sm" className="min-h-11 text-xs" disabled={clearing || loading} onClick={() => setConfirm(true)}>{t("Limpiar terminadas")}</Button>
      </div>
      <div role="group" aria-label={t("Duración de las pruebas terminadas")} className="mt-2 grid grid-cols-4 gap-1">
        {([null, "5m", "15m", "4h"] as const).map((w) => <button type="button" key={w ?? "all"} aria-pressed={window === w} onClick={() => onWindow(w)} className={`min-h-11 rounded-lg text-xs font-semibold ${window === w ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>{w === null ? t("Todas") : w === "5m" ? "5 min" : w === "15m" ? "15 min" : "4 h"}</button>)}
      </div>
      {loading ? <p role="status" className="mt-3 text-xs text-muted-foreground">{t("Cargando pruebas terminadas…")}</p> : finished.length ? <PredictPaperActive {...cards} plays={finished} /> : <p className="mt-3 text-xs text-muted-foreground">{t("No hay tarjetas terminadas para mostrar.")}</p>}
      {hasMore && <Button type="button" variant="outline" className="mt-2 min-h-11 w-full" disabled={loadingMore || clearing} onClick={onMore}>{t("Ver más pruebas guardadas")}</Button>}
    </section>
      </ActionSheetContent>
    </Dialog>
    <AlertDialog open={confirm} onOpenChange={(value) => { if (!clearing) { setConfirm(value); setFailed(false); } }}>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-xl">
        <AlertDialogTitle>{t("¿Limpiar todas las terminadas?")}</AlertDialogTitle>
        <AlertDialogDescription>{t("Se retirarán todas las tarjetas terminadas de todas las duraciones, incluidas las que no has cargado. Los datos de análisis, ganancias y presupuesto se conservan. Las pruebas en curso siguen abiertas.")}</AlertDialogDescription>
        {failed && <p role="alert" className="text-sm text-destructive">{t("No se pudieron limpiar las tarjetas. Inténtalo de nuevo.")}</p>}
        <Button type="button" disabled={clearing} className="min-h-11" onClick={() => { void clear(); }}>{t(clearing ? "Limpiando…" : "Cerrar todas las terminadas")}</Button>
        <AlertDialogCancel disabled={clearing} className="min-h-11">{t("Cancelar")}</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}