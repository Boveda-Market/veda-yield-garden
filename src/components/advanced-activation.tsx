import { useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { AdvancedAutopilot } from "@/components/advanced-autopilot";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { advancedSetupPending } from "@/lib/advanced-wallet";
import { useI18n } from "@/lib/i18n";

/** Latched so the card stays open (with its confirmation) until the person continues; it never closes itself while a step is missing. */
export function useActivationGate() {
  const pending = advancedSetupPending(useBovedaSession().advancedSetup);
  const [open, setOpen] = useState(pending);
  useEffect(() => { if (pending) setOpen(true); }, [pending]);
  return { open: open || pending, done: () => { if (!pending) setOpen(false); } };
}

function Step({ n, done, icon, title, why, children }: { n: number; done: boolean; icon: ReactNode; title: string; why: string; children?: ReactNode }) {
  return <li className="grid gap-2 rounded-xl border border-border p-3">
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
      <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-success/15 text-success" : "bg-primary/10 text-primary"}`}>{done ? <CheckCircle2 size={18} /> : n}</span>
      <div className="min-w-0"><p className="flex items-center gap-1.5 font-semibold">{icon}{title}</p><p className="mt-0.5 text-xs leading-4 text-muted-foreground">{why}</p></div>
    </div>
    {children}
  </li>;
}

/** Own-wallet accounts: connect the key (Autopilot needs it) and link an email once, before the first deposit. Render inside a Dialog. */
export function AdvancedActivation({ onDone, onCancel, doneLabel, onLinkEmail }: { onDone: () => void; onCancel: () => void; doneLabel?: string; onLinkEmail?: () => void }) {
  const session = useBovedaSession();
  const en = useI18n().lang === "en";
  const setup = session.advancedSetup;
  const keyDone = !!setup && !setup.needsKey;
  const emailDone = !!setup && !setup.needsEmail;
  const complete = keyDone && emailDone;
  return <div className="grid gap-3">
    <DialogTitle className="pr-10 font-display text-xl">{en ? "Activate your account to deposit" : "Activa tu cuenta para depositar"}</DialogTitle>
    <DialogDescription>{en ? "You came in with your own wallet. Explore and withdraw freely; to deposit, complete these two steps once." : "Entraste con tu propia billetera. Explora y retira con libertad; para depositar, completa estos dos pasos una sola vez."}</DialogDescription>
    <ol className="grid gap-2">
      <Step n={1} done={keyDone} icon={<KeyRound size={15} className="shrink-0" aria-hidden />} title={en ? "Connect your wallet's key" : "Conecta la llave de tu billetera"} why={en ? "Autopilot needs it to adjust your vault and reinvest your interest while the app is closed." : "El piloto automático la necesita para ajustar tu bóveda y reinvertir tus intereses con la app cerrada."}>
        <AdvancedAutopilot />
      </Step>
      <Step n={2} done={emailDone} icon={<Mail size={15} className="shrink-0" aria-hidden />} title={en ? "Link your email" : "Vincula tu email"} why={emailDone ? session.security?.email ?? (en ? "Email linked." : "Email vinculado.") : en ? "So you can recover your account and sign in from your phone with the same wallet." : "Para recuperar tu cuenta y entrar también desde tu celular con la misma billetera."}>
        {!emailDone && <Button variant={keyDone ? "default" : "outline"} className="min-h-11 w-full" disabled={!keyDone || !session.security} onClick={() => { onLinkEmail?.(); session.security?.linkEmail(); }}>{keyDone ? (en ? "Link my email" : "Vincular mi email") : (en ? "Connect the key first" : "Primero conecta la llave")}</Button>}
        {!emailDone && session.security?.message && <p role="status" className="text-xs text-muted-foreground">{session.security.message}</p>}
      </Step>
    </ol>
    {complete && <p role="status" className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-sm font-medium"><ShieldCheck size={18} className="shrink-0 text-success" aria-hidden />{en ? "Account activated. You can deposit now." : "Cuenta activada. Ya puedes depositar."}</p>}
    <div data-sheet-actions="" className="sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background/95 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
      <Button size="lg" disabled={!complete} onClick={onDone}>{complete ? doneLabel ?? (en ? "Continue" : "Continuar") : en ? "Complete both steps to continue" : "Completa los dos pasos para continuar"}</Button>
      {!complete && <Button variant="ghost" onClick={onCancel}>{en ? "Not now" : "Ahora no"}</Button>}
    </div>
  </div>;
}

/**
 * The activation card as its own sheet. While the secure email window is open the sheet stops trapping focus and ignores
 * taps outside it, so the code can be typed there and the card underneath stays open; ✕ and «Ahora no» still close it.
 */
export function ActivationSheet({ onDone, onClose, doneLabel }: { onDone: () => void; onClose: () => void; doneLabel?: string }) {
  const session = useBovedaSession();
  const en = useI18n().lang === "en";
  const [linking, setLinking] = useState(false);
  const needsEmail = session.advancedSetup?.needsEmail !== false;
  const message = session.security?.message;
  useEffect(() => { if (!needsEmail || message) setLinking(false); }, [needsEmail, message]);
  return <Dialog open modal={!linking} onOpenChange={(open) => { if (!open) onClose(); }}>
    <ActionSheetContent closeLabel={en ? "Close" : "Cerrar"} onInteractOutside={(event) => { if (linking) event.preventDefault(); }}>
      <AdvancedActivation onDone={onDone} onCancel={onClose} onLinkEmail={() => setLinking(true)} {...(doneLabel ? { doneLabel } : {})} />
    </ActionSheetContent>
  </Dialog>;
}

/** Billetera reminder for own-wallet accounts that have not finished activating; hidden for everyone else. */
export function AdvancedActivationCard() {
  const session = useBovedaSession();
  const en = useI18n().lang === "en";
  const [open, setOpen] = useState(false);
  const setup = session.advancedSetup;
  if (!advancedSetupPending(setup) && !open) return null;
  const chip = (done: boolean, label: string) => <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${done ? "border-success/40 text-success" : "border-border text-muted-foreground"}`}>{done && <CheckCircle2 size={13} aria-hidden />}{label}</span>;
  return <section className="grid gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4">
    <div><h3 className="font-display text-base font-semibold">{en ? "Activate your account to deposit" : "Activa tu cuenta para depositar"}</h3>
      <p className="mt-1 text-sm leading-5 text-muted-foreground">{en ? "Two steps, once: connect your wallet's key and link your email. Meanwhile you can explore and withdraw." : "Dos pasos, una sola vez: conecta la llave de tu billetera y vincula tu email. Mientras tanto puedes explorar y retirar."}</p></div>
    <div className="flex flex-wrap gap-2">{chip(!!setup && !setup.needsKey, en ? "1 · Key" : "1 · Llave")}{chip(!!setup && !setup.needsEmail, en ? "2 · Email" : "2 · Email")}</div>
    <Button className="min-h-11 w-full" onClick={() => setOpen(true)}>{en ? "Activate now" : "Activar ahora"}</Button>
    {open && <ActivationSheet onDone={() => setOpen(false)} onClose={() => setOpen(false)} doneLabel={en ? "Done" : "Listo"} />}
  </section>;
}
