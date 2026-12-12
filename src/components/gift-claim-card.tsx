import { Check, Gift, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { ActionSuccess } from "@/components/action-success";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/google-button";
import { WorkingLine } from "@/components/move-steps";
import { useT } from "@/lib/i18n";
import type { PublicVaultGift } from "@/lib/vault-gifts";
import trumpLogo from "@/assets/trump-logo.png";

/** Presentation shared by the live claim flow and isolated screenshot checks; no signing or session logic. */
export function GiftClaimCard({ gift, authenticated, ready, canActivate, phase, error, onGoogle, onEmail, onActivate, onWallet }: {
  gift: PublicVaultGift; authenticated: boolean; ready: boolean; canActivate: boolean;
  phase: "idle" | "claim" | "deposit"; error: string | null;
  onGoogle: () => void; onEmail: () => void; onActivate: () => void; onWallet: () => void;
}) {
  const t = useT();
  const vaultName = t(gift.vaultId === "trump" ? "Bóveda TRUMP" : "Bóveda Bitcoin");
  const busy = phase !== "idle";
  return <section className="flex w-full flex-col gap-4" aria-label={t("Tu regalo")}>
    <div className="gift-banner relative isolate overflow-hidden rounded-lg border border-gift-gold/60 px-6 py-7 text-center text-gift-foreground">
      <span aria-hidden className="gift-banner-seal mx-auto grid size-14 place-items-center rounded-full border border-gift-gold/40 text-gift-gold"><Gift size={28} strokeWidth={1.5} /></span>
      <p className="mt-4 text-sm text-gift-muted">{t("{name} te envió un regalo", { name: gift.senderName || t("Un amigo") })}</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tabular-nums">${(Number(gift.amountMicro) / 1e6).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h1>
      <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-gift-gold"><img src={gift.vaultId === "trump" ? trumpLogo : "/tokens/btc.svg"} alt="" width={22} height={22} className="size-[22px] shrink-0 object-contain" />{vaultName}</p>
      <p className="mt-4 break-words text-base leading-6">{gift.message.trim() || t(gift.vaultId === "trump" ? "Un comienzo en TRUMP." : "Un comienzo en Bitcoin.")}</p>
    </div>
    {busy ? <div className="grid gap-3" aria-live="polite">
      <ol aria-label={t("Progreso de tu regalo")} className="grid grid-cols-2 gap-2 text-xs">
        {[t("Recibir regalo"), t("Activar Bóveda")].map((label, i) => <li key={label} className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border ${phase === "deposit" || i === 0 ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>
          {i === 0 && phase === "deposit" ? <Check size={14} /> : <span>{i + 1}</span>}{label}
        </li>)}
      </ol>
      <WorkingLine text={t(phase === "claim" ? "Recibiendo tu regalo…" : "Activando tu Bóveda…")} />
    </div> : !authenticated ? <>
      <p className="text-center text-sm text-muted-foreground">{t("Entra con Google y tu Bóveda queda abierta sola: recibimos el regalo y lo depositamos por ti. Su valor puede subir o bajar.")}</p>
      <GoogleButton className="min-h-12 w-full" disabled={!ready} onClick={onGoogle}>{t("Continuar con Google")}</GoogleButton>
      <Button variant="ghost" disabled={!ready} onClick={onEmail}><Mail size={16} />{t("Usar mi correo")}</Button>
    </> : <>
      <p className="text-center text-sm leading-5 text-muted-foreground">{t("Al continuar, autorizas recibir el regalo y depositarlo en tu Bóveda. Su valor puede subir o bajar.")}</p>
      <Button size="lg" className="min-h-12 w-full px-3" disabled={!canActivate} onClick={onActivate}>{t(error ? "Continuar" : "Activar mi Bóveda ahora")}</Button>
      {!canActivate && !error && <p className="text-center text-xs text-muted-foreground">{t("Preparando tu billetera…")}</p>}
    </>}
    <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><ShieldCheck size={15} className="shrink-0 text-primary" />{t("Gratis para ti: la reserva de operaciones ya viene pagada.")}</p>
    {error && <div className="grid gap-2"><p role="alert" className="text-center text-sm text-destructive">{error}</p><Button variant="outline" onClick={onWallet}>{t("Ver mi Billetera")}</Button></div>}
  </section>;
}

export function GiftClaimReceipt({ amount, vaultId, signature, onClose }: { amount: string; vaultId: string; signature: string | null; onClose: () => void }) {
  const t = useT();
  return <div className="relative w-full">
    <div aria-hidden className="pointer-events-none absolute inset-x-5 -top-3 z-10 flex justify-between text-gift-gold motion-safe:animate-ping motion-safe:[animation-iteration-count:1] motion-safe:[animation-duration:1200ms]">
      <Sparkles size={18} /><Sparkles size={24} className="mt-5 text-primary" /><Sparkles size={18} />
    </div>
    <ActionSuccess title={t("¡Tu Bóveda está activa!")}
      body={t("Tu regalo quedó depositado. Consulta tu balance y los intereses generados en Mi Portafolio.")}
      amount={{ value: amount, unit: "$" }} signature={signature}
      details={[{ label: t("Destino"), value: t(vaultId === "trump" ? "Bóveda TRUMP" : "Bóveda Bitcoin") }]}
      doneLabel={t("Ver mi Portafolio")} onClose={onClose} />
  </div>;
}