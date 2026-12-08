import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { GoogleButton } from "@/components/google-button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { CoinbaseNote } from "@/components/coinbase-note";
import { useT } from "@/lib/i18n";
import { BankLoginSheet } from "@/components/bank-login-sheet";
import { deviceHasPasskey } from "@/lib/passkey-device";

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
export function LoginSheet({ open, onOpenChange, title, body, googleLabel, preferGoogle = false }: { open: boolean; onOpenChange: (o: boolean) => void; title?: string | undefined; body?: string | undefined; googleLabel?: string; preferGoogle?: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  useEffect(() => { if (session.authenticated && open) onOpenChange(false); }, [session.authenticated, open, onOpenChange]);
  const close = () => onOpenChange(false);
  const [bio, setBio] = useState(false);
  useEffect(() => { setBio(deviceHasPasskey()); }, [open]);
  if (bio && !preferGoogle) return <BankLoginSheet open={open} onOpenChange={onOpenChange} />;
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <ActionSheetContent>
      <DialogTitle className="pr-10 font-display text-xl">{title ?? t("¿Listo para tu primera jugada?")}</DialogTitle>
      <DialogDescription asChild><div>{body && <p className="mb-2 text-sm text-muted-foreground">{body}</p>}<FirstDepositSteps onGoogle={() => { close(); session.login("google"); }} /><CoinbaseNote /></div></DialogDescription>
      <div className="mt-4 grid gap-2">
        <GoogleButton className="h-12 w-full" onClick={() => { close(); session.login("google"); }}>{googleLabel ?? t("Continuar con Google")}</GoogleButton>
        <Button variant="secondary" className="h-11 w-full" onClick={() => { close(); session.login("email"); }}>{t("Entrar con email")}</Button>
        <Button variant="outline" className="h-11 w-full" onClick={() => { close(); session.login("wallet"); }}>{t("Avanzado")}</Button>
        <Button variant="ghost" className="w-full" onClick={close}>{t("Seguir mirando")}</Button>
      </div>
    </ActionSheetContent>
  </Dialog>;
}

/** The 3 simple steps to a first deposit; after sign-in the chosen vault/round reopens on its own so the last step is one tap. */
export function FirstDepositSteps({ onGoogle }: { onGoogle?: () => void }) {
  const t = useT();
  const steps = [["1", "Entra con Google", "1 toque, sin contraseñas"], ["2", "Recarga dólares", "Apple Pay, tarjeta o Coinbase"], ["3", "Confirma", "Revisa la cotización y deposita"]] as const;
  return <ol className="mb-3 grid grid-cols-3 gap-1.5">{steps.map(([n, a, b], i) => {
    const active = i === 0 && !!onGoogle;
    const content = <><span className={`mb-1 flex size-5 items-center justify-center rounded-full text-[11px] font-black ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{n}</span><span className="block text-xs font-extrabold leading-tight text-foreground">{t(a)}</span><span className="mt-0.5 block text-[10px] leading-tight text-muted-foreground">{t(b)}</span></>;
    return <li key={n} className="min-w-0">{active
      ? <button type="button" onClick={onGoogle} className="h-full min-h-11 w-full rounded-xl border border-primary bg-primary/10 px-2 py-2 text-left transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{content}</button>
      : <div className="h-full rounded-xl border border-border/70 bg-muted/30 px-2 py-2">{content}</div>}</li>;
  })}</ol>;
}
