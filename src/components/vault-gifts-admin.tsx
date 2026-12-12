import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useRealWallet } from "@/hooks/use-real-wallet";
import { decimalToUnits } from "@/lib/onboarding";
import { giftFundingShortfall } from "@/lib/gift-funding";
import { BuyUsdc } from "@/components/buy-usdc";
import { notify } from "@/lib/notify";
import { confirmVaultGiftCancellation, confirmVaultGiftFunding, createVaultGift, listVaultGifts, prepareVaultGiftCancellation, prepareVaultGiftFunding, quoteVaultGift } from "@/lib/vault-gifts.functions";
import { newVaultGiftClaimToken, type VaultGiftDto, type VaultGiftQuote, type VaultGiftReceipt } from "@/lib/vault-gifts";
import trumpLogo from "@/assets/trump-logo.png";
import { ArrowRight, Check, Copy, CreditCard, Gift, Mail, MessageCircle, Share2, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TapAmount } from "@/components/ui/tap-amount";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { useT } from "@/lib/i18n";
import { canCancelGift } from "@/lib/vault-gifts";
import { GIFT_MESSAGE_LIMIT, initialGiftDraft, validGiftDraft, type GiftDraft } from "@/lib/vault-gift-preview";

const usd = (micro: bigint | string) => `$${(Number(micro) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function GiftEnvelope({ draft }: { draft: GiftDraft }) {
  const t = useT();
  return <figure aria-label={t("Vista previa del regalo")} className="relative isolate overflow-hidden rounded-lg border border-invite-2/60 bg-invite-surface px-4 py-3 text-invite-foreground">
    <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-invite-2/15"><path d="M0 0 200 112 400 0M0 200 160 105M400 200 240 105" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    <div className="flex items-start justify-between gap-3"><p className="max-w-[75%] break-words text-xs text-invite-muted">{draft.recipient.trim() ? t("Para {name}", { name: draft.recipient.trim() }) : t("Para alguien especial")}</p><Gift size={20} className="shrink-0 text-invite-2" /></div>
    <p className="mt-1 font-display text-3xl font-bold tabular-nums">${/^\d+(\.\d{0,6})?$/.test(draft.amount) ? Number(draft.amount).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</p>
    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-invite-2"><img src={draft.vault === "btc" ? "/tokens/btc.svg" : trumpLogo} alt="" width={16} height={16} />{t(draft.vault === "btc" ? "Bóveda Bitcoin" : "Bóveda TRUMP")}</p>
    <figcaption className="mt-2 min-h-5 break-words text-sm leading-5">{draft.message.trim() || t(draft.vault === "btc" ? "Un comienzo en Bitcoin." : "Un comienzo en TRUMP.")}</figcaption>
  </figure>;
}

const LINK_KEY = "boveda-gift-link:";
const savedToken = (id: string) => { try { return window.localStorage.getItem(LINK_KEY + id); } catch { return null; } };
const claimUrl = (token: string, vaultId: string) => `${window.location.origin}/regalo?v=${vaultId === "trump" ? "trump" : "btc"}#c=${token}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const asDraft = (gift: VaultGiftDto): GiftDraft => ({ amount: (Number(gift.amountMicro) / 1e6).toString(), vault: gift.vaultId === "trump" ? "trump" : "btc", recipient: "", email: gift.recipientEmail ?? "", message: gift.message });
const STATUS: Record<string, string> = { awaiting_funding: "Sin fondear", funding: "Confirmando pago…", pending: "Pendiente de reclamo", claiming: "Reclamando…", cancelling: "Cancelando…", claimed: "Reclamado", cancelled: "Cancelado · Reembolsado", review: "En revisión" };
type Step = "idle" | "creating" | "signing" | "confirming";

async function pollReceipt(check: () => Promise<VaultGiftReceipt>): Promise<VaultGiftReceipt> {
  for (let i = 0; i < 40; i++) {
    const receipt = await check();
    if (receipt.state !== "pending") return receipt;
    await wait(2500);
  }
  return { state: "pending" };
}

/** Owner-only live gifts (server re-verifies the admin account): real quote, one wallet signature, real custody and refunds. */
export function VaultGiftsAdmin({ compact = false, banner = false, list = false }: { compact?: boolean; banner?: boolean; list?: boolean }) {
  const t = useT();
  const navigate = useNavigate();
  const session = useBovedaSession();
  const wallet = useRealWallet(session.walletAddress);
  const available = wallet.data?.success ? decimalToUnits(wallet.data.data.usdc, 6) : null;
  const quoteFn = useServerFn(quoteVaultGift), createFn = useServerFn(createVaultGift), listFn = useServerFn(listVaultGifts);
  const prepareFn = useServerFn(prepareVaultGiftFunding), confirmFn = useServerFn(confirmVaultGiftFunding);
  const prepareCancelFn = useServerFn(prepareVaultGiftCancellation), confirmCancelFn = useServerFn(confirmVaultGiftCancellation);
  const [draft, setDraft] = useState<GiftDraft>(initialGiftDraft);
  const [gifts, setGifts] = useState<VaultGiftDto[]>([]);
  const [open, setOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [quote, setQuote] = useState<VaultGiftQuote | null>(null);
  const [quoteError, setQuoteError] = useState(false);
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<VaultGiftDto | null>(null);
  const [sharing, setSharing] = useState<VaultGiftDto | null>(null);
  const [cancelling, setCancelling] = useState<VaultGiftDto | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [buy, setBuy] = useState(0);
  const [buyNeed, setBuyNeed] = useState<bigint | null>(null);
  const update = <K extends keyof GiftDraft>(key: K, value: GiftDraft[K]) => setDraft((previous) => ({ ...previous, [key]: value }));
  const valid = validGiftDraft(draft);
  const badEmail = draft.email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim());
  const busy = step !== "idle";
  const missing = giftFundingShortfall(quote ? BigInt(quote.totalMicro) : null, available);

  useEffect(() => {
    if (!open || done || busy) return;
    const timer = setInterval(() => { void wallet.refetch(); }, 5000);
    return () => clearInterval(timer);
  }, [open, done, busy, wallet.refetch]);

  const refresh = useCallback(async () => { try { setGifts(await listFn({ data: {} })); } catch { /* list stays as last read */ } }, [listFn]);
  useEffect(() => { void refresh(); }, [refresh]);
  // While a gift is mid-cancel or mid-claim, re-read so an expired attempt returns to «Pendiente» (with its buttons) without reloading.
  const transitional = gifts.some((g) => g.status === "cancelling" || g.status === "claiming" || g.status === "funding");
  useEffect(() => {
    if (!transitional || cancelBusy) return;
    const timer = setInterval(() => { void refresh(); }, 15_000);
    return () => clearInterval(timer);
  }, [transitional, cancelBusy, refresh]);

  useEffect(() => {
    if (!open || done || !validGiftDraft(draft)) { setQuote(null); return; }
    let live = true;
    setQuote(null); setQuoteError(false);
    const timer = setTimeout(() => { quoteFn({ data: { vault: draft.vault, amount: draft.amount } }).then((q) => { if (live) setQuote(q); }).catch(() => { if (live) setQuoteError(true); }); }, 400);
    return () => { live = false; clearTimeout(timer); };
  }, [open, done, draft.amount, draft.vault, quoteFn, available]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setOverviewOpen(false); setDraft(initialGiftDraft()); setDone(null); setError(null); setStep("idle"); setOpen(true); };

  const send = async () => {
    if (!valid || !quote || !session.walletAddress || missing !== 0n || busy) return;
    setError(null);
    try {
      setStep("creating");
      const id = crypto.randomUUID(), claimToken = newVaultGiftClaimToken();
      const email = draft.email.trim();
      const gift = await createFn({ data: { id, vault: draft.vault, amount: draft.amount, wallet: session.walletAddress, claimToken, message: draft.message.trim(), ...(email ? { recipientEmail: email } : {}) } });
      try { window.localStorage.setItem(LINK_KEY + gift.id, claimToken); } catch { /* the link is shown below anyway */ }
      const prepared = await prepareFn({ data: { id: gift.id } });
      setStep("signing");
      const signature = await session.signAndSend(Uint8Array.from(prepared.transaction));
      setStep("confirming");
      const receipt = await pollReceipt(() => confirmFn({ data: { id: gift.id, signature } }));
      await refresh();
      if (receipt.state === "confirmed") { setDone(receipt.gift); notify("success", t("Regalo listo para compartir")); }
      else setError(t(receipt.state === "review" ? "El pago quedó en revisión. No vuelvas a intentarlo; lo verificaremos." : receipt.state === "pending" ? "El pago sigue confirmándose. Revisa «Mis Regalos» en un momento." : "El pago no se completó. No se movió dinero."));
    } catch (e) {
      await refresh();
      setError(e instanceof Error && e.message ? e.message : t("No se pudo crear el regalo. No se movió dinero."));
    } finally { setStep("idle"); }
  };

  const cancel = async (gift: VaultGiftDto) => {
    setCancelBusy(true);
    try {
      const prepared = await prepareCancelFn({ data: { id: gift.id } });
      const signature = await session.signAndSend(Uint8Array.from(prepared.transaction));
      const receipt = await pollReceipt(() => confirmCancelFn({ data: { id: gift.id, signature } }));
      notify(receipt.state === "confirmed" ? "success" : "info", t(receipt.state === "confirmed" ? "Regalo cancelado y reembolsado" : "La cancelación sigue confirmándose"));
      setCancelling(null);
    } catch (e) {
      notify("error", e instanceof Error && e.message ? e.message : t("No se pudo cancelar. No se movió dinero."));
    } finally { setCancelBusy(false); await refresh(); }
  };

  const stepLabel = step === "creating" ? "Preparando el regalo…" : step === "signing" ? "Autoriza en tu billetera…" : "Confirmando el pago…";

  const copyLink = async (gift: VaultGiftDto) => { const token = savedToken(gift.id); if (!token) { notify("error", t("El enlace solo se guarda en el dispositivo donde creaste el regalo.")); return; } try { await navigator.clipboard.writeText(claimUrl(token, gift.vaultId)); notify("success", t("Enlace copiado")); } catch { notify("error", t("No se pudo copiar")); } };
  const giftList = <ul className="mt-4 space-y-3">{gifts.map((gift) => <li key={gift.id} className="rounded-lg border border-border bg-card p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3"><div className="min-w-0"><p className="break-words font-semibold">{gift.recipientEmail || t("Para alguien especial")}</p><p className="mt-1 text-xs text-muted-foreground">{t(gift.vaultId === "trump" ? "Bóveda TRUMP" : "Bóveda Bitcoin")} · {new Date(gift.createdAt).toLocaleDateString()}</p></div><p className="shrink-0 font-display text-xl font-bold tabular-nums">{usd(gift.amountMicro)}</p></div>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">{t(STATUS[gift.status] ?? gift.status)}</p>
        {canCancelGift(gift.status) && <div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" className="min-h-11" onClick={() => void copyLink(gift)}><Copy size={16} />{t("Copiar enlace")}</Button><Button variant="outline" className="min-h-11" onClick={() => { setOverviewOpen(false); setSharing(gift); }}><Share2 size={17} />{t("Compartir")}</Button><Button variant="ghost" className="min-h-11 text-destructive" onClick={() => { setOverviewOpen(false); setCancelling(gift); }}><Trash2 size={16} />{t("Cancelar regalo")}</Button></div>}
      </li>)}</ul>;

  const overview = <>
    <header className="border-b border-border pb-5">
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck size={15} />{t("Solo tu cuenta · Dinero real")}</p>
      {!compact && <h3 className="font-display text-2xl font-bold">{t("Regala una Bóveda")}</h3>}
      <p className="mt-1 text-sm text-muted-foreground">{t("Regala una Bóveda desde $5 (más costos de red).")}</p>
      <ol className="mt-4 grid gap-2 text-sm leading-5 text-muted-foreground">
        <li className="flex gap-2"><span className="font-semibold text-primary">1.</span><p>{t("Elige el monto y la Bóveda: Bitcoin o TRUMP.")}</p></li>
        <li className="flex gap-2"><span className="font-semibold text-primary">2.</span><p>{t("Comparte el enlace: por WhatsApp, mensaje o desde tu propio correo.")}</p></li>
        <li className="flex gap-2"><span className="font-semibold text-primary">3.</span><p>{t("Tu amigo la reclama gratis y queda vinculado a ti: cobras comisiones de por vida por sus operaciones.")}</p></li>
      </ol>
      <Button className="mt-4 min-h-11" onClick={start}><Gift size={18} />{t("Preparar regalo")}<ArrowRight size={16} /></Button>
    </header>
    {gifts.length > 0 && !list && <div>
      <h3 className="font-display text-lg font-semibold">{t("Mis Regalos")}</h3>
      {giftList}
    </div>}

  </>;

  return <section className={compact ? "min-w-0" : "space-y-5"}>
    {list ? (gifts.length > 0 ? giftList : <GiftListEmpty onStart={start} />) : compact && banner ? <Button variant="ghost" aria-label={t("Regala una Bóveda")} aria-haspopup="dialog" onClick={() => setOverviewOpen(true)} className="gift-banner group relative h-auto min-h-36 w-full justify-start gap-4 overflow-hidden whitespace-normal rounded-lg border border-gift-gold/60 p-4 text-left text-gift-foreground hover:text-gift-foreground sm:px-5">
      <span aria-hidden className="gift-banner-seal grid size-11 shrink-0 place-items-center rounded-lg border border-gift-gold/40 text-gift-gold sm:size-16"><Gift className="!size-6 sm:!size-8" strokeWidth={1.5} /></span>
      <span className="min-w-0 flex-1">
        <span className="inline-flex items-center rounded-full border border-gift-gold/40 bg-gift-gold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gift-gold">{t("Hasta 60% en comisiones")}</span>
        <span className="mt-1.5 block font-display text-lg font-extrabold leading-6 sm:text-2xl sm:leading-7">{t("Regala una Bóveda")}</span>
        <span className="mt-1 block text-xs leading-5 text-gift-muted">{t("Inicia a tu amigo desde $10. Él la reclama gratis y tú cobras hasta el 60% de las comisiones de su cuenta de por vida.")}</span>
        <span className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-gift-gold">{t("Regalar y ganar comisiones")}<ArrowRight aria-hidden className="transition-transform motion-safe:group-hover:translate-x-1" /></span>
      </span>
    </Button> : compact ? <Button variant="ghost" aria-label={t("Regala una Bóveda")} aria-haspopup="dialog" onClick={() => setOverviewOpen(true)} className="group h-auto min-h-20 w-full justify-start gap-3 whitespace-normal rounded-lg border border-invite-2/50 bg-invite-surface p-4 text-left text-invite-foreground hover:bg-invite-surface hover:text-invite-foreground">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-invite-2/15 text-invite-2"><Gift aria-hidden className="size-6" /></span>
      <span className="min-w-0 flex-1"><span className="block font-display text-lg font-extrabold">{t("Regala una Bóveda")}</span><span className="mt-0.5 block text-xs font-semibold leading-5 text-invite-muted">{t("Regala una Bóveda desde $5 (más costos de red).")}</span></span>
      <ArrowRight aria-hidden className="shrink-0 text-invite-2 transition-transform group-hover:translate-x-0.5" />
    </Button> : overview}
    {compact && !list && <Dialog open={overviewOpen} onOpenChange={setOverviewOpen}>
      <ActionSheetContent closeLabel={t("Cerrar")}>
        <DialogHeader className="pr-8 text-left"><DialogTitle>{t("Regala una Bóveda")}</DialogTitle><DialogDescription className="sr-only">{t("Preparación y seguimiento privado")}</DialogDescription></DialogHeader>
        <div className="space-y-5">{overview}</div>
      </ActionSheetContent>
    </Dialog>}

    <Dialog open={open} onOpenChange={(value) => { if (!busy) setOpen(value); }}>
      <ActionSheetContent className="gap-2" closeLabel={t("Cerrar")}>
        <DialogHeader className="pr-8 text-left"><DialogTitle>{t(done ? "¡Regalo listo!" : "Regala una Bóveda")}</DialogTitle><DialogDescription>{t("Solo tu cuenta · Dinero real")}</DialogDescription></DialogHeader>
        {done ? <>
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Check size={20} />{t("Pagado {total}. El regalo espera a tu amigo.", { total: usd(done.totalMicro) })}</div>
          <GiftEnvelope draft={asDraft(done)} />
          <div data-sheet-actions className="sticky bottom-0 bg-background py-2"><Button className="min-h-11 w-full whitespace-normal" onClick={() => { setOpen(false); setSharing(done); }}><Share2 size={17} />{t("Compartir el regalo")}</Button></div>
        </> : <>
          <GiftEnvelope draft={draft} />
          <div><div className="mb-1 flex justify-between gap-3 text-xs text-muted-foreground"><span>{t("Monto del regalo")}</span><span>{t("Desde $5")}</span></div><TapAmount value={draft.amount} label={t("Monto del regalo")} prefix="$" onChange={(value) => update("amount", value)} />
            <div className="mt-2 grid grid-cols-4 gap-2">{[10, 25, 50, 100].map((amount) => <Button key={amount} disabled={busy} variant={draft.amount === String(amount) ? "default" : "outline"} className="min-h-11" aria-pressed={draft.amount === String(amount)} onClick={() => update("amount", String(amount))}>${amount}</Button>)}</div>
            {!valid && !badEmail && <p role="alert" className="mt-1 text-xs text-destructive">{t("Importe entre $5 y $5,000, con hasta 6 decimales.")}</p>}
          </div>
          <div role="radiogroup" aria-label={t("Elige la bóveda")} className="grid grid-cols-2 gap-2">{(["btc", "trump"] as const).map((vault) => <Button key={vault} disabled={busy} role="radio" aria-checked={draft.vault === vault} className="min-h-11 px-2 text-xs" variant={draft.vault === vault ? "secondary" : "outline"} onClick={() => update("vault", vault)}><img src={vault === "btc" ? "/tokens/btc.svg" : trumpLogo} alt="" width={18} height={18} />{t(vault === "btc" ? "Bóveda Bitcoin" : "Bóveda TRUMP")}</Button>)}</div>
          <details className="border-y border-border py-2"><summary className="min-h-8 cursor-pointer text-sm font-semibold">{t("Personalizar")}</summary><div className="mt-2 grid gap-2">
            <Input aria-label={t("Nombre del destinatario (opcional)")} placeholder={t("Nombre del destinatario (opcional)")} value={draft.recipient} maxLength={60} onChange={(event) => update("recipient", event.target.value)} />
            <Input type="email" aria-label={t("Correo del destinatario (opcional)")} placeholder={t("Correo del destinatario (opcional)")} value={draft.email} maxLength={254} onChange={(event) => update("email", event.target.value)} aria-invalid={badEmail} />
            {badEmail && <p role="alert" className="text-xs text-destructive">{t("Revisa el correo del destinatario.")}</p>}
            <label className="grid gap-1 text-xs text-muted-foreground">{t("Dedicatoria (opcional)")}<textarea className="min-h-16 w-full resize-none rounded-md border border-input bg-background p-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" value={draft.message} maxLength={GIFT_MESSAGE_LIMIT} onChange={(event) => update("message", event.target.value)} /></label><p className="text-right text-xs text-muted-foreground">{draft.message.length}/{GIFT_MESSAGE_LIMIT}</p>
            <p className="text-xs leading-4 text-muted-foreground">{t("El regalo espera en custodia temporal; la bóveda se abre cuando lo reclamen. No genera intereses mientras espera.")}</p>
          </div></details>
          <div data-sheet-actions className="sticky bottom-0 space-y-2 border-t border-border bg-background py-2">
            <dl className="grid gap-1 text-xs"><div className="flex justify-between gap-3"><dt>{t("Monto del regalo")}</dt><dd>{quote ? usd(quote.amountMicro) : "—"}</dd></div><div className="flex justify-between gap-3 text-muted-foreground"><dt>{t("Reserva de operaciones")}</dt><dd>{quote ? usd(quote.reserveChargeMicro) : "—"}</dd></div><div className="flex justify-between gap-3 text-muted-foreground"><dt>{t("Comisión de Bóveda")}</dt><dd>$0.00</dd></div><div className="flex justify-between gap-3 pt-1 font-semibold"><dt>{t("Total")}</dt><dd>{quote ? usd(quote.totalMicro) : valid && !quoteError ? <Loader2 size={14} className="animate-spin" aria-label={t("Cotizando…")} /> : "—"}</dd></div></dl>
            {quoteError && <p role="alert" className="text-xs text-destructive">{t("No se pudo cotizar ahora. Inténtalo de nuevo.")}</p>}
            {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
            {!busy && missing !== null && missing > 0n ? <>
              <p role="status" className="text-xs text-muted-foreground">{t("Te faltan {amount} para enviar el regalo.", { amount: usd(missing) })}</p>
              <Button className="min-h-11 w-full" onClick={() => { setError(null); setBuyNeed(missing); setOpen(false); setBuy((n) => n + 1); }}><CreditCard size={18} />{t("Añadir fondos")}</Button>
            </> : <Button disabled={!valid || !quote || busy || !session.walletAddress || missing !== 0n} className="min-h-11 w-full" onClick={() => void send()}>{busy ? <><Loader2 size={18} className="animate-spin" />{t(stepLabel)}</> : missing === null && quote ? <><Loader2 size={18} className="animate-spin" />{t("Comprobando saldo…")}</> : <><Gift size={18} />{t("Enviar")}</>}</Button>}
          </div>
        </>}
      </ActionSheetContent>
    </Dialog>

    {buy > 0 && <BuyUsdc auto={buy} {...(buyNeed !== null && buyNeed > 0n ? { needMicro: buyNeed } : {})} onFinished={() => { setBuy(0); setOpen(false); void navigate({ to: "/wallet" }); }} />}

    <ShareSheet gift={sharing} onClose={() => setSharing(null)} />

    <Dialog open={cancelling !== null} onOpenChange={(value) => { if (!value && !cancelBusy) setCancelling(null); }}><ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogHeader className="pr-8 text-left"><DialogTitle>{t("¿Cancelar este regalo?")}</DialogTitle><DialogDescription>{t("El enlace deja de funcionar y recuperas el monto y la reserva en tu Billetera.")}</DialogDescription></DialogHeader>
      <p className="font-display text-3xl font-semibold">{cancelling ? usd(cancelling.totalMicro) : "—"}</p>
      <div data-sheet-actions className="grid grid-cols-1 gap-2"><Button variant="destructive" disabled={cancelBusy} className="min-h-11" onClick={() => { if (cancelling) void cancel(cancelling); }}>{cancelBusy ? <Loader2 className="animate-spin" /> : <Trash2 />}{t(cancelBusy ? "Cancelando…" : "Cancelar y reembolsar")}</Button><Button variant="outline" disabled={cancelBusy} className="min-h-11" onClick={() => setCancelling(null)}>{t("Mantener regalo")}</Button></div>
    </ActionSheetContent></Dialog>
  </section>;
}

export function GiftListEmpty({ onStart }: { onStart?: () => void }) {
  const t = useT();
  return <div className="rounded-lg border border-dashed border-border p-6 text-center">
    <Gift aria-hidden className="mx-auto size-8 text-gift-gold" />
    <p className="mt-2 font-semibold">{t("Aún no has enviado regalos")}</p>
    <p className="mt-1 text-sm text-muted-foreground">{t("Aquí verás tus regalos pendientes con su enlace para copiar o compartir.")}</p>
    {onStart && <Button className="mt-4 min-h-11" onClick={onStart}><Gift size={18} />{t("Preparar regalo")}</Button>}
  </div>;
}

function ShareSheet({ gift, onClose }: { gift: VaultGiftDto | null; onClose: () => void }) {
  const t = useT();
  const token = gift ? savedToken(gift.id) : null;
  const url = token && gift ? claimUrl(token, gift.vaultId) : null;
  const text = gift && url ? t("Te regalé una Bóveda de {amount} en Bóveda Market 🎁 Reclámala gratis aquí: {url}", { amount: usd(gift.amountMicro), url }) : "";
  const subject = t("Te regalé una Bóveda 🎁");
  const vaultName = gift?.vaultId === "trump" ? t("la Bóveda TRUMP") : t("la Bóveda Bitcoin");
  const dedication = gift ? (gift.message.trim() || t(gift.vaultId === "trump" ? "Un comienzo en TRUMP." : "Un comienzo en Bitcoin.")) : "";
  const emailBody = gift && url ? [
    t("¡Hola!"), "",
    t("Te envié una Bóveda de regalo con {amount} en {vault} para que comiences a generar rendimientos en dólares.", { amount: usd(gift.amountMicro), vault: vaultName }), "",
    t("Dedicatoria:"), `«${dedication}»`, "",
    t("👉 Reclámala gratis aquí:"), url, "",
    t("¿Cómo funciona?"),
    t("1. Abre el enlace (es gratis y no necesitas tarjeta)."),
    t("2. Entra con tu cuenta de Google en segundos."),
    t("3. Tu Bóveda queda abierta y generando rendimientos en dólares."), "",
    "───────────────",
    t("Aviso de seguridad y privacidad:"),
    t("• Este enlace es de uso único y contiene un saldo reservado para ti."),
    t("• Bóveda Market nunca te pedirá contraseñas, claves privadas ni dinero para retirar."),
    t("Soporte oficial: solutions@bovedamarket.app · bovedamarket.app"),
  ].join("\n") : "";
  const copy = async () => { if (!url) return; try { await navigator.clipboard.writeText(url); notify("success", t("Enlace copiado")); } catch { notify("error", t("No se pudo copiar")); } };
  const share = async () => { if (!url) return; if (navigator.share) { try { await navigator.share({ title: subject, text, url }); } catch { /* person closed the share menu */ } } else await copy(); };
  return <Dialog open={gift !== null} onOpenChange={(value) => { if (!value) onClose(); }}><ActionSheetContent closeLabel={t("Cerrar")}>
    <DialogHeader className="pr-8 text-left"><DialogTitle>{t("Compartir regalo")}</DialogTitle><DialogDescription>{t("Solo tu cuenta · Dinero real")}</DialogDescription></DialogHeader>
    {gift && <GiftEnvelope draft={asDraft(gift)} />}
    {url ? <p className="break-all rounded-md border border-border bg-muted/40 p-2 text-xs">{url}</p> : <p className="text-sm text-muted-foreground">{t("El enlace solo se guarda en el dispositivo donde creaste el regalo.")}</p>}
    <p className="text-xs leading-4 text-muted-foreground">{t("Quien tenga este enlace puede reclamar el regalo: compártelo solo con tu amigo.")}</p>
    <div className="grid grid-cols-2 gap-2">
      <Button asChild={!!url} disabled={!url} variant="outline" className="min-h-11">{url ? <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a> : <span><MessageCircle />WhatsApp</span>}</Button>
      <Button asChild={!!url} disabled={!url} variant="outline" className="min-h-11 whitespace-normal">{url ? <a href={`mailto:${encodeURIComponent(gift?.recipientEmail ?? "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`}><Mail />{t("Enviar por correo")}</a> : <span><Mail />{t("Enviar por correo")}</span>}</Button>
      <Button disabled={!url} variant="outline" className="min-h-11 whitespace-normal" onClick={() => void share()}><Share2 />{t("Compartir desde el celular")}</Button>
      <Button disabled={!url} variant="outline" className="min-h-11" onClick={() => void copy()}><Copy />{t("Copiar enlace")}</Button>
    </div>
    <Button className="min-h-11" onClick={onClose}>{t("Cerrar")}</Button>
  </ActionSheetContent></Dialog>;
}
