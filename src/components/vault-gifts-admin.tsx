import { useState } from "react";
import trumpLogo from "@/assets/trump-logo.png";
import { ArrowRight, Cake, Check, Copy, Gift, Mail, MessageCircle, Rocket, Share2, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TapAmount } from "@/components/ui/tap-amount";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useT } from "@/lib/i18n";
import { canCancelGift } from "@/lib/vault-gifts";
import { cancelGiftPreview, createGiftPreview, GIFT_MESSAGE_LIMIT, initialGiftDraft, previewGiftQuote, validGiftDraft, type GiftDraft, type GiftOccasion, type GiftPreview } from "@/lib/vault-gift-preview";

const usd = (micro: bigint | string) => `$${(Number(micro) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const occasions = [
  { id: "start", label: "Un buen comienzo", line: "Tu primer paso cuenta.", icon: Rocket },
  { id: "birthday", label: "Cumpleaños", line: "Un nuevo año, nuevas posibilidades.", icon: Cake },
  { id: "bitcoin", label: "Bitcoin", line: "Un comienzo en Bitcoin.", icon: Gift },
  { id: "thanks", label: "Gracias", line: "Por todo lo que compartes.", icon: Gift },
] as const;

function GiftEnvelope({ draft }: { draft: GiftDraft }) {
  const t = useT();
  const occasion = occasions.find((item) => item.id === draft.occasion) ?? occasions[0];
  const Icon = occasion.icon;
  return <figure aria-label={t("Elige tu tarjeta")} className="relative isolate overflow-hidden rounded-lg border border-invite-2/60 bg-invite-surface px-4 py-3 text-invite-foreground">
    <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-invite-2/15"><path d="M0 0 200 112 400 0M0 200 160 105M400 200 240 105" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    <div className="flex items-start justify-between gap-3"><p className="max-w-[75%] break-words text-xs text-invite-muted">{draft.recipient.trim() ? t("Para {name}", { name: draft.recipient.trim() }) : t("Para alguien especial")}</p><Icon size={20} className="shrink-0 text-invite-2" /></div>
    <p className="mt-1 font-display text-3xl font-bold tabular-nums">${/^\d+(\.\d{0,6})?$/.test(draft.amount) ? Number(draft.amount).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</p>
    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-invite-2"><img src={draft.vault === "btc" ? "/tokens/btc.svg" : trumpLogo} alt="" width={16} height={16} />{t(draft.vault === "btc" ? "Bóveda Bitcoin" : "Bóveda TRUMP")}</p>
    <figcaption className="mt-2 min-h-5 break-words text-sm leading-5">{draft.message.trim() || t(occasion.line)}</figcaption>
  </figure>;
}

/** Private operator presentation only. No wallet hooks, server functions, credentials, storage, or share URLs. */
export function VaultGiftsAdmin() {
  const t = useT();
  const [draft, setDraft] = useState<GiftDraft>(initialGiftDraft);
  const [examples, setExamples] = useState<GiftPreview[]>([]);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<GiftPreview | null>(null);
  const [sharing, setSharing] = useState<GiftPreview | null>(null);
  const [cancelling, setCancelling] = useState<GiftPreview | null>(null);
  const update = <K extends keyof GiftDraft>(key: K, value: GiftDraft[K]) => setDraft((previous) => ({ ...previous, [key]: value }));
  let quote: ReturnType<typeof previewGiftQuote> | null = null;
  try { quote = previewGiftQuote(draft.amount); } catch { /* The form displays invalid amounts without a fabricated total. */ }
  const valid = validGiftDraft(draft);
  const badEmail = draft.email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim());
  const start = () => { setDraft(initialGiftDraft()); setSaved(null); setOpen(true); };
  const save = () => {
    if (!valid) return;
    const example = createGiftPreview(draft, crypto.randomUUID());
    setExamples((previous) => [example, ...previous]);
    setSaved(example);
  };

  return <section className="space-y-5">
    <header className="border-b border-border pb-5">
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck size={15} />{t("Vista privada · Sin dinero real")}</p>
      <h3 className="font-display text-2xl font-bold">{t("Regalar una Bóveda")}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{t("Un detalle hoy. Un comienzo para mañana.")}</p>
      <Button className="mt-4 min-h-11" onClick={start}><Gift size={18} />{t("Preparar regalo")}<ArrowRight size={16} /></Button>
      <p className="mt-3 max-w-xl text-xs leading-5 text-muted-foreground">{t("Esta vista no crea regalos, no mueve fondos ni envía mensajes. Los importes de la reserva son ilustrativos.")}</p>
    </header>
    <div>
      <h3 className="font-display text-lg font-semibold">{t("Mis Regalos")}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{t("Ejemplos de esta sesión; desaparecen al salir del panel.")}</p>
      {examples.length === 0 ? <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground"><Gift className="text-primary" size={26} />{t("Todavía no tienes ejemplos guardados.")}</div> : <ul className="mt-4 space-y-3">{examples.map((example) => <li key={example.id} className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-semibold">{example.recipient || t("Para alguien especial")}</p><p className="mt-1 text-xs text-muted-foreground">{t(example.vault === "btc" ? "Bóveda Bitcoin" : "Bóveda TRUMP")} · {t("Sin fondos")}</p></div><p className="shrink-0 font-display text-xl font-bold tabular-nums">{usd(example.amountMicro)}</p></div>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">{t(example.status === "cancelled" ? "Cancelado · Ejemplo" : "Pendiente de reclamo · Ejemplo")}</p>
        {canCancelGift(example.status) && <div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" className="min-h-11" onClick={() => setSharing(example)} aria-label={t("Compartir regalo")} title={t("Compartir regalo")}><Share2 size={17} />{t("Compartir")}</Button><Button variant="ghost" className="min-h-11 text-destructive" onClick={() => setCancelling(example)}><Trash2 size={16} />{t("Cancelar ejemplo")}</Button></div>}
      </li>)}</ul>}
    </div>

    <Dialog open={open} onOpenChange={setOpen}>
      <ActionSheetContent className="gap-2" closeLabel={t("Cerrar")}>
        <DialogHeader className="pr-8 text-left"><DialogTitle>{t(saved ? "Ejemplo guardado" : "Regalar una Bóveda")}</DialogTitle><DialogDescription>{t("Vista privada · Sin dinero real")}</DialogDescription></DialogHeader>
        {saved ? <>
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Check size={20} />{t("No se creó un regalo real ni se descontó dinero.")}</div>
          <GiftEnvelope draft={saved} />
          <div data-sheet-actions className="sticky bottom-0 bg-background py-2"><Button className="min-h-11 w-full whitespace-normal" onClick={() => { setOpen(false); setSharing(saved); }}><Share2 size={17} />{t("Ver opciones para compartir")}</Button></div>
        </> : <>
          <GiftEnvelope draft={draft} />
          <div><div className="mb-1 flex justify-between gap-3 text-xs text-muted-foreground"><span>{t("Monto del regalo")}</span><span>{t("Desde $5")}</span></div><TapAmount value={draft.amount} label={t("Monto del regalo")} prefix="$" onChange={(value) => update("amount", value)} />
            <div className="mt-2 grid grid-cols-4 gap-2">{[5, 10, 25, 50].map((amount) => <Button key={amount} variant={draft.amount === String(amount) ? "default" : "outline"} className="min-h-11" aria-pressed={draft.amount === String(amount)} onClick={() => update("amount", String(amount))}>${amount}</Button>)}</div>
            {!quote && <p role="alert" className="mt-1 text-xs text-destructive">{t("Importe entre $5 y $5,000, con hasta 6 decimales.")}</p>}
          </div>
          <div role="radiogroup" aria-label={t("Elige la bóveda")} className="grid grid-cols-2 gap-2">{(["btc", "trump"] as const).map((vault) => <Button key={vault} role="radio" aria-checked={draft.vault === vault} className="min-h-11 px-2 text-xs" variant={draft.vault === vault ? "secondary" : "outline"} onClick={() => update("vault", vault)}><img src={vault === "btc" ? "/tokens/btc.svg" : trumpLogo} alt="" width={18} height={18} />{t(vault === "btc" ? "Bóveda Bitcoin" : "Bóveda TRUMP")}</Button>)}</div>
          <div role="radiogroup" aria-label={t("Elige tu tarjeta")} className="grid grid-cols-2 gap-2">{occasions.map(({ id, label, icon: Icon }) => <Button key={id} role="radio" aria-checked={draft.occasion === id} variant={draft.occasion === id ? "secondary" : "outline"} className="min-h-11 px-2 text-xs" onClick={() => update("occasion", id as GiftOccasion)}><Icon size={16} />{t(label)}</Button>)}</div>
          <details className="border-y border-border py-2"><summary className="min-h-8 cursor-pointer text-sm font-semibold">{t("Personalizar")}</summary><div className="mt-2 grid gap-2">
            <Input aria-label={t("Nombre del destinatario (opcional)")} placeholder={t("Nombre del destinatario (opcional)")} value={draft.recipient} maxLength={60} onChange={(event) => update("recipient", event.target.value)} />
            <Input type="email" aria-label={t("Correo del destinatario (opcional)")} placeholder={t("Correo del destinatario (opcional)")} value={draft.email} maxLength={254} onChange={(event) => update("email", event.target.value)} aria-invalid={badEmail} />
            {badEmail && <p role="alert" className="text-xs text-destructive">{t("Revisa el correo del destinatario.")}</p>}
            <label className="grid gap-1 text-xs text-muted-foreground">{t("Dedicatoria (opcional)")}<textarea className="min-h-16 w-full resize-none rounded-md border border-input bg-background p-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={draft.message} maxLength={GIFT_MESSAGE_LIMIT} onChange={(event) => update("message", event.target.value)} /></label><p className="text-right text-xs text-muted-foreground">{draft.message.length}/{GIFT_MESSAGE_LIMIT}</p>
            <p className="text-xs leading-4 text-muted-foreground">{t("El regalo espera en custodia temporal; la bóveda se abre cuando lo reclamen. No genera intereses mientras espera.")}</p>
          </div></details>
          <p className="text-xs leading-4 text-muted-foreground">{t("Sin vencimiento. Cancelable antes del reclamo.")}</p>
          <div data-sheet-actions className="sticky bottom-0 space-y-2 border-t border-border bg-background py-2"><dl className="grid gap-1 text-xs"><div className="flex justify-between gap-3"><dt>{t("Monto del regalo")}</dt><dd>{quote ? usd(quote.amountMicro) : "—"}</dd></div><div className="flex justify-between gap-3 text-muted-foreground"><dt>{t("Reserva de operaciones (ejemplo)")}</dt><dd>{quote ? usd(quote.reserveChargeMicro) : "—"}</dd></div><div className="flex justify-between gap-3 pt-1 font-semibold"><dt>{t("Total ilustrativo")}</dt><dd>{quote ? usd(quote.totalMicro) : "—"}</dd></div></dl><Button disabled={!valid} className="min-h-11 w-full" onClick={save}><Gift size={18} />{t("Guardar ejemplo")}</Button></div>
        </>}
      </ActionSheetContent>
    </Dialog>

    <Dialog open={sharing !== null} onOpenChange={(value) => { if (!value) setSharing(null); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogHeader className="pr-8 text-left"><DialogTitle>{t("Compartir regalo")}</DialogTitle><DialogDescription>{t("Vista privada · Sin dinero real")}</DialogDescription></DialogHeader>
      {sharing && <GiftEnvelope draft={sharing} />}
      <p className="text-sm leading-5 text-muted-foreground">{t("WhatsApp, correo y compartir desde el celular estarán disponibles cuando el reclamo esté listo. Todavía no existe un enlace para este ejemplo.")}</p>
      <div className="grid grid-cols-2 gap-2"><Button disabled variant="outline" className="min-h-11"><MessageCircle />WhatsApp</Button><Button disabled variant="outline" className="min-h-11 whitespace-normal"><Mail />{t("Enviar por correo")}</Button><Button disabled variant="outline" className="min-h-11 whitespace-normal"><Share2 />{t("Compartir desde el celular")}</Button><Button disabled variant="outline" className="min-h-11"><Copy />{t("Copiar enlace")}</Button></div>
      <Button className="min-h-11" onClick={() => setSharing(null)}>{t("Cerrar")}</Button>
    </ActionSheetContent></Dialog>

    <Dialog open={cancelling !== null} onOpenChange={(value) => { if (!value) setCancelling(null); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogHeader className="pr-8 text-left"><DialogTitle>{t("¿Cancelar este ejemplo?")}</DialogTitle><DialogDescription>{t("En un regalo real recuperarías el monto y la reserva después de verificar la cancelación. Aquí no hay fondos que devolver.")}</DialogDescription></DialogHeader>
      <p className="font-display text-3xl font-semibold">{cancelling ? usd(cancelling.totalMicro) : "—"}</p>
      <div className="grid grid-cols-1 gap-2"><Button variant="destructive" className="min-h-11" onClick={() => { if (cancelling) setExamples((previous) => previous.map((example) => example.id === cancelling.id ? cancelGiftPreview(example) : example)); setCancelling(null); }}><Trash2 />{t("Cancelar ejemplo")}</Button><Button variant="outline" className="min-h-11" onClick={() => setCancelling(null)}>{t("Mantener ejemplo")}</Button></div>
    </ActionSheetContent></Dialog>
  </section>;
}