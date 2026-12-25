import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { GoogleButton } from "@/components/google-button";
import { Loader2 } from "lucide-react";
import { LoginAlert } from "@/components/login-alert";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";

const SEEN_KEY = "boveda:login-nudge";
const DELAY_MS = 30_000;
const SCROLL_RATIO = 0.5;
const AUTO_NUDGE = false;

/** Gentle sign-in sheet for visitors: shows once per visit after 30 s or half-page scroll. */
export function LoginNudge() {
  const t = useT();
  const session = useBovedaSession();
  const [open, setOpen] = useState(false);
  const signedIn = session.authenticated;
  useEffect(() => {
    if (signedIn || !session.ready) return;
    if (new URLSearchParams(window.location.search).has("acceso")) { setOpen(true); return; }
    // No timed sign-in popup while visitors explore: sign-in only opens from ?acceso or a money action.
    if (!AUTO_NUDGE) return;
    try { if (sessionStorage.getItem(SEEN_KEY)) return; } catch { /* ignore */ }
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
      if (!document.querySelector("[role=dialog]")) setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_RATIO) show();
    };
    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    const cleanup = () => { window.clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
    return cleanup;
  }, [signedIn, session.ready]);
  return <LoginSheet open={open} onOpenChange={setOpen} />;
}

/** Sign-in sheet (Google first), shared by the timed nudge and by actions that need an account, e.g. Depositar. */
export function LoginSheet({ open, onOpenChange, title, body, googleLabel, directAccess = false }: { open: boolean; onOpenChange: (o: boolean) => void; title?: string | undefined; body?: string | undefined; googleLabel?: string; preferGoogle?: boolean; directAccess?: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  useEffect(() => { if (session.authenticated && open) onOpenChange(false); }, [session.authenticated, open, onOpenChange]);
  const close = () => onOpenChange(false);
  const [access, setAccess] = useState(directAccess);
  // Google keeps this card open: closing it stepped the phone history back while Google was opening, and hid any failure.
  const [opening, setOpening] = useState(false);
  const [quiet, setQuiet] = useState(false);
  useEffect(() => { if (!open) { setAccess(directAccess); setOpening(false); setQuiet(false); } }, [open, directAccess]);
  useEffect(() => {
    if (!opening) return;
    const id = window.setTimeout(() => { setOpening(false); setQuiet(true); }, 20_000);
    // Coming back from Google with the phone's Back button restores this page as it was: let the person try again.
    const restored = (e: PageTransitionEvent) => { if (e.persisted) setOpening(false); };
    window.addEventListener("pageshow", restored);
    return () => { window.clearTimeout(id); window.removeEventListener("pageshow", restored); };
  }, [opening]);
  const failed = !!session.error && session.error !== t("Conectando el acceso seguro…");
  const busy = opening && !failed;
  const notice = failed ? session.error : quiet ? t("Google no respondió. Inténtalo de nuevo o entra con email.") : null;
  const google = () => { setQuiet(false); setOpening(true); session.login("google"); };
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <ActionSheetContent closeLabel={t("Cerrar")}>
      <DialogTitle className="pr-10 font-display text-xl">{directAccess ? title ?? t("Elige cómo entrar") : access ? t("Elige cómo entrar") : title ?? t("Crea tu cuenta inteligente")}</DialogTitle>
      <DialogDescription>{directAccess ? body ?? t("Elige cómo entrar") : access ? t("Primero entra a tu cuenta para recargar dólares o confirmar tu depósito.") : body ?? t("Elige por dónde comenzar. Para recargar o confirmar, primero necesitas entrar a tu cuenta.")}</DialogDescription>
      {access ? <div className="grid gap-2">
        <GoogleButton className="h-12 w-full" disabled={busy} aria-busy={busy} onClick={google}>{busy ? <><Loader2 size={16} aria-hidden className="animate-spin motion-reduce:animate-none" />{t("Abriendo Google…")}</> : googleLabel ?? t("Continuar con Google")}</GoogleButton>
        {notice && <LoginAlert message={notice} onDismiss={() => { setQuiet(false); session.clearError?.(); }} />}
        <Button variant="secondary" className="h-11 w-full" onClick={() => { close(); session.login("email"); }}>{t("Entrar con email")}</Button>
        <Button variant="outline" className="h-11 w-full" onClick={() => { close(); session.login("wallet"); }}>{t("Avanzado")}</Button>
        {!directAccess && <Button variant="ghost" className="h-11 w-full" onClick={() => setAccess(false)}>{t("Atrás")}</Button>}
        <Button variant="ghost" className="w-full" onClick={close}>{t("Seguir mirando")}</Button>
      </div> : <><FirstDepositSteps onContinue={() => setAccess(true)} /><Button variant="ghost" className="w-full" onClick={close}>{t("Seguir mirando")}</Button></>}
    </ActionSheetContent>
  </Dialog>;
}

/** Every entry opens the same access chooser, never authentication or a money action itself. */
export function FirstDepositSteps({ onContinue }: { onContinue?: () => void }) {
  const t = useT();
  const steps = ["Entrar con email", "Recarga dólares", "Confirma"] as const;
  return <div className="grid gap-2">{steps.map((label) => <Button key={label} type="button" variant="outline" className="h-12 w-full" onClick={onContinue}>{t(label)}<span aria-hidden className="ml-auto">→</span></Button>)}</div>;
}
