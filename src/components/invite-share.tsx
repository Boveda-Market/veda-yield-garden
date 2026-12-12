import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Gift, Share2, ChevronRight, Copy, Check, Pencil, QrCode, Mail } from "lucide-react";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { HOOK_TEXT, hookLink } from "@/lib/invite-hooks";
import { normalizeCode } from "@/lib/affiliate";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { getAffiliateDashboard } from "@/lib/affiliate.functions";

export const shareText = (t: (s: string) => string) => t(HOOK_TEXT.yield);

/** One-tap share buttons (native sheet, WhatsApp, Telegram) for a referral link. */
export function ShareButtons({ link, onCopied }: { link: string; onCopied?: () => void }) {
  const t = useT();
  const text = shareText(t);
  async function share() {
    if (navigator.share) { try { await navigator.share({ title: "Bóveda Market", text, url: link }); } catch { /* cancelled */ } return; }
    await navigator.clipboard.writeText(`${text} ${link}`); onCopied?.();
  }
  const enc = encodeURIComponent;
  return <>
    <Button size="sm" className="min-h-11 min-w-0 px-2" onClick={() => void share()}><Share2 size={14} />{t("Compartir")}</Button>
    <Button size="sm" asChild className="min-h-11 min-w-0 bg-whatsapp px-2 text-brand-foreground hover:bg-whatsapp hover:brightness-110"><a href={`https://wa.me/?text=${enc(`${text} ${link}`)}`} target="_blank" rel="noopener noreferrer"><WaLogo />WhatsApp</a></Button>
    <Button size="sm" asChild className="min-h-11 min-w-0 bg-telegram px-2 text-brand-foreground hover:bg-telegram hover:brightness-110"><a href={`https://t.me/share/url?url=${enc(link)}&text=${enc(text)}`} target="_blank" rel="noopener noreferrer"><TgLogo />Telegram</a></Button>
  </>;
}

/** Highlighted "Invite and earn" card for Mi Billetera. */
export function InvitePromoCard() {
  const t = useT();
  const session = useBovedaSession();
  const load = useServerFn(getAffiliateDashboard);
  const [code, setCode] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!session.authenticated) return;
    void (async () => { try { const token = await session.getAccessToken?.(); if (!token) return; const r = await load({ data: { token } }); if (r.success) { setCode(r.dashboard.code); setPending((Number(r.dashboard.pendingRaw) / 1e6).toFixed(2)); } } catch { /* optional card */ } })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.authenticated]);
  const link = code ? `${window.location.origin}/?ref=${code}` : "";
  return <section aria-label={t("Invita y gana")} className="rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-5">
    <div className="flex items-start gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><Gift size={22} aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-semibold">{t("Gana más compartiendo Bóveda Market")}</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("Llévate el 50% de las ganancias de tus invitados, en USDC directo a tu wallet. A ellos no les cuesta nada extra.")}</p>
      </div>
    </div>
    {code && <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"><span className="text-muted-foreground">{t("Tu código")}: <span className="font-mono font-semibold text-foreground">{code}</span></span>{pending && <span className="text-muted-foreground">{t("Por cobrar")}: <span className="font-semibold text-foreground">{pending} USDC</span></span>}</div>}
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {link && <div className="grid w-full grid-cols-3 gap-2"><ShareButtons link={link} onCopied={() => setCopied(true)} /></div>}
      <Button size="sm" variant="ghost" asChild><Link to="/invita">{t("Ver mi panel")}<ChevronRight size={14} /></Link></Button>
    </div>
    {copied && <p role="status" className="mt-2 text-xs text-muted-foreground">{t("Enlace copiado.")}</p>}
  </section>;
}


const WaLogo = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41"/></svg>;
const TgLogo = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>;

/** Modern "Invita y Gana" hero: 3 steps + one-tap copy/share, first thing on /invita. */
export function InviteHero({ link, code, preview, onCopied, onSaveCode }: { onSaveCode?: (code: string) => Promise<string | null>; link: string; code: string; referred: number; pending: string; preview: boolean; onCopied?: () => void; ready?: boolean; missing?: string; busy?: boolean; onClaim?: () => void }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [draft, setDraft] = useState(code);
  const [editMsg, setEditMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const text = shareText(t);
  const flash = () => { setCopied(true); onCopied?.(); setTimeout(() => setCopied(false), 2000); };
  async function copy() { try { await navigator.clipboard.writeText(link); } catch { /* ignore */ } flash(); }
  async function share(msg: string, url: string) { if (navigator.share) { try { await navigator.share({ title: "Bóveda Market", text: msg, url }); } catch { /* cancelled */ } return; } try { await navigator.clipboard.writeText(`${msg} ${url}`); } catch { /* ignore */ } flash(); }
  const cleanDraft = normalizeCode(draft);
  async function save() { if (!cleanDraft) { setEditMsg(t("Usa de 4 a 16 letras o números, sin espacios.")); return; } if (!onSaveCode) return; setSaving(true); setEditMsg(null); const err = await onSaveCode(cleanDraft); setSaving(false); if (err) setEditMsg(err); else setEditOpen(false); }
  return <section aria-labelledby="invite-share-title" className="border-y border-border py-5">
    <h2 id="invite-share-title" className="font-display text-xl font-bold">{t("Otras formas de invitar")}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{t("Comparte tu enlace sin regalar fondos.")}</p>
    <div className="mt-3 flex items-center justify-between gap-2">
      <p className="min-w-0 break-all text-xs text-muted-foreground">{t("Tu código")}: <span className="font-mono font-semibold text-foreground">{code}</span></p>
      <Button variant="outline" size="sm" className="min-h-11 shrink-0" onClick={() => { setDraft(code); setEditMsg(null); setEditOpen(true); }}><Pencil size={14} />{t("Personalizar")}</Button>
    </div>
    <div className="mt-2 flex min-h-12 items-center overflow-hidden rounded-lg border border-border bg-muted/40">
      <p title={link} className="min-w-0 flex-1 truncate px-3 text-xs text-muted-foreground">{link}</p>
      <Button variant="ghost" aria-live="polite" className="h-11 shrink-0 rounded-none border-l border-border px-3" onClick={() => void copy()}>{copied ? <><Check size={18} />{t("¡Copiado!")}</> : <><Copy size={18} />{t("Copiar")}</>}</Button>
    </div>
    <div role="group" aria-label={t("Compartir")} className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
      <ShareButtons link={link} onCopied={flash} />
      <Button variant="outline" aria-label={t("Mostrar QR")} className="min-h-11 min-w-0 px-2" onClick={() => setQrOpen(true)}><QrCode size={18} /><span className="sm:hidden">QR</span><span className="hidden sm:inline">{t("Mostrar QR")}</span></Button>
      <Button variant="outline" asChild aria-label={t("Enviar por correo")} className="min-h-11 min-w-0 px-2"><a href={`mailto:?subject=${encodeURIComponent("Bóveda Market")}&body=${encodeURIComponent(`${text}\n\n${link}`)}`}><Mail size={18} /><span>{t("Correo")}</span></a></Button>
    </div>
    <InviteQrSheet open={qrOpen} onOpenChange={setQrOpen} link={link} code={code} text={text} />
    <div className="mt-5 border-t border-border pt-4">
      <div className="flex items-center gap-3">
        <img src="/tokens/btc.svg" alt="Bitcoin" width={28} height={28} className="shrink-0" />
        <p className="min-w-0 text-sm font-semibold leading-5">{t("Reserva estratégica de Bitcoin")} · {t("Con Sofía")}</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
      <Button variant="outline" className="min-h-11" onClick={() => void share(t(HOOK_TEXT.btc), hookLink(link, "btc"))}><Share2 size={16} />{t("Compartir")}</Button>
      <Button variant="link" asChild><Link to="/portfolio">{t("Ver pantalla de Sofía")} →</Link></Button>
    </div>
    </div>
    {preview && <p className="mt-3 text-xs text-muted-foreground">{t("Vista de ejemplo: inicia sesión para obtener tu enlace real.")}</p>}
    <Dialog open={editOpen} onOpenChange={setEditOpen}>
      <ActionSheetContent>
        <DialogTitle className="font-display text-xl font-bold">{t("Personaliza tu enlace")}</DialogTitle>
        <p className="mt-1 text-sm text-muted-foreground">{t("Usa de 4 a 16 letras o números, sin espacios.")}</p>
        <input autoFocus value={draft} maxLength={16} onChange={(e) => setDraft(e.target.value.toUpperCase())} aria-label={t("Tu código")} className="mt-4 w-full rounded-xl border border-input bg-card px-4 py-3 font-mono text-lg font-bold uppercase outline-none focus:ring-2 focus:ring-ring" />
        <p className="mt-2 truncate font-mono text-sm text-primary">{link.replace(/^https?:\/\//, "").replace(/\?ref=.*/, "")}?ref={cleanDraft ?? draft}</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{t("Tus invitados actuales se mantienen. Al cambiar el código, comparte el nuevo enlace: el anterior deja de funcionar.")}</p>
        {editMsg && <p role="status" className="mt-2 text-sm font-semibold text-destructive">{editMsg}</p>}
        <Button className="mt-4 h-12 w-full text-base font-bold" disabled={saving || !cleanDraft || cleanDraft === code} onClick={() => void save()}>{saving ? t("Guardando…") : t("Guardar mi enlace")}</Button>
      </ActionSheetContent>
    </Dialog>
  </section>;
}

/** Full-screen-friendly QR for in-person invites: the guest scans it with the phone camera and lands with the code saved. */
export function InviteQrSheet({ open, onOpenChange, link, code, text }: { open: boolean; onOpenChange: (o: boolean) => void; link: string; code: string; text: string }) {
  const t = useT();
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!open || !link) return;
    let alive = true;
    void import("qrcode").then((QR) => QR.toDataURL(link, { width: 560, margin: 1, errorCorrectionLevel: "M" })).then((u) => { if (alive) setSrc(u); }).catch(() => { if (alive) setSrc(null); });
    return () => { alive = false; };
  }, [open, link]);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <ActionSheetContent>
      <DialogTitle className="text-center font-display text-xl font-bold">{t("Invita en persona")}</DialogTitle>
      <p className="mt-1 text-center text-sm text-muted-foreground">{t("Que apunte la cámara de su celular a este código.")}</p>
      <div className="mx-auto mt-4 w-full max-w-[280px] rounded-3xl bg-white p-4 shadow-sm">
        {src ? <img src={src} alt={t("Código QR de tu invitación")} width={248} height={248} className="aspect-square w-full" /> : <div className="aspect-square w-full animate-pulse rounded-xl bg-muted" aria-hidden />}
      </div>
      <p className="mt-3 text-center text-sm">{t("Tu código")}: <span className="font-mono font-bold">{code}</span></p>
      <Button asChild className="mt-4 h-12 w-full bg-whatsapp text-base font-bold text-brand-foreground hover:bg-whatsapp hover:brightness-110"><a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`} target="_blank" rel="noopener noreferrer"><WaLogo />{t("Mejor envíaselo por WhatsApp")}</a></Button>
    </ActionSheetContent>
  </Dialog>;
}
