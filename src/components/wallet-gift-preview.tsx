import { Suspense, useState } from "react";
import { Gift } from "lucide-react";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { lazyWithReload } from "@/lib/lazy-reload";
import { canViewGiftPreview } from "@/lib/vault-gift-preview";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";

const VaultGiftsAdmin = lazyWithReload(() => import("@/components/vault-gifts-admin").then((module) => ({ default: module.VaultGiftsAdmin })));

/** The designated account gets the real gift flow; everyone else sees the same banner with a "coming soon" card that moves no money. Servers verify financial access separately. */
export function WalletGiftPreview({ banner = false, list = false }: { banner?: boolean; list?: boolean }) {
  const session = useBovedaSession();
  const t = useT();
  if (canViewGiftPreview({ ready: session.ready, authenticated: session.authenticated, email: session.security?.email })) {
    return <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">{t("Cargando…")}</p>}><VaultGiftsAdmin compact banner={banner} list={list} /></Suspense>;
  }
  return list ? <GiftListEmptyLazy /> : <GiftComingSoon />;
}

const GiftListEmptyLazy = lazyWithReload(() => import("@/components/vault-gifts-admin").then((module) => ({ default: () => <module.GiftListEmpty /> })));

function GiftComingSoon() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const steps = [
    t("Elige Bitcoin o TRUMP y un monto desde $10."),
    t("Añade una dedicatoria y envía el enlace por WhatsApp o correo."),
    t("Tu amigo la reclama gratis y queda vinculado a ti: cobras comisiones de por vida por sus operaciones."),
  ];
  return <>
    <Button variant="ghost" aria-label={t("Regala una reserva personal estratégica de Bitcoin")} aria-haspopup="dialog" onClick={() => setOpen(true)} className="gift-banner group relative h-auto min-h-36 w-full justify-start gap-4 overflow-hidden whitespace-normal rounded-lg border border-gift-gold/60 p-4 text-left text-gift-foreground hover:text-gift-foreground sm:px-5">
      <span aria-hidden className="gift-banner-seal grid size-11 shrink-0 place-items-center rounded-lg border border-gift-gold/40 text-gift-gold sm:size-16"><Gift className="!size-6 sm:!size-8" strokeWidth={1.5} /></span>
      <span className="min-w-0 flex-1">
        <span className="inline-block rounded-full border border-gift-gold/50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-gift-gold">{t("Hasta 60% en comisiones")}</span>
        <span className="mt-1.5 block font-display text-xl font-extrabold leading-tight">{t("Regala una reserva personal estratégica de Bitcoin")}</span>
        <span className="mt-1 block text-sm leading-5 text-gift-muted">{t("Obsequia desde $10 una reserva en Bóveda Market que genera intereses continuos. Tu amigo la activa gratis con su correo y tú cobras hasta el 60% de sus comisiones de por vida.")}</span>
        <span className="mt-2 block text-sm font-bold text-gift-gold">{t("Regalar reserva estratégica")} →</span>
      </span>
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <ActionSheetContent closeLabel={t("Cerrar")}>
        <DialogHeader>
          <DialogTitle>{t("Regala una tarjeta digital")}</DialogTitle>
          <DialogDescription>{t("Estamos preparando las tarjetas de regalo digitales. Muy pronto podrás enviar la tuya desde aquí.")}</DialogDescription>
        </DialogHeader>
        <ol className="grid gap-2">
          {steps.map((step, i) => <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-lg border p-3 text-sm leading-5"><span className="grid size-6 place-items-center rounded-full bg-gift-gold text-xs font-bold text-gift-deep">{i + 1}</span><span className="min-w-0">{step}</span></li>)}
        </ol>
        <Button onClick={() => setOpen(false)} className="w-full">{t("Entendido")}</Button>
      </ActionSheetContent>
    </Dialog>
  </>;
}
