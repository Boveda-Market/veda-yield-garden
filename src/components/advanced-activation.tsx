import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, Headset, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { AdvancedAutopilot } from "@/components/advanced-autopilot";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { advancedJourneyStep, advancedSetupPending, isEmailExemptWallet, type AdvancedJourneyStep } from "@/lib/advanced-wallet";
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
  const emailExempt = isEmailExemptWallet(session.walletAddress);
  const keyDone = !!setup && !setup.needsKey;
  const emailDone = !!setup && !setup.needsEmail;
  const complete = keyDone && emailDone;
  return <div className="grid gap-3">
    <DialogTitle className="pr-10 font-display text-xl">{en ? "Activate your account to deposit" : "Activa tu cuenta para depositar"}</DialogTitle>
    <DialogDescription>{emailExempt ? (en ? "You came in with your own wallet. Explore and withdraw freely; to deposit, complete this step once." : "Entraste con tu propia billetera. Explora y retira con libertad; para depositar, completa este paso una sola vez.") : (en ? "You came in with your own wallet. Explore and withdraw freely; to deposit, complete these two steps once." : "Entraste con tu propia billetera. Explora y retira con libertad; para depositar, completa estos dos pasos una sola vez.")}</DialogDescription>
    <ol className="grid gap-2">
      <Step n={1} done={keyDone} icon={<KeyRound size={15} className="shrink-0" aria-hidden />} title={en ? "Connect your wallet's key" : "Conecta la llave de tu billetera"} why={en ? "Autopilot needs it to adjust your vault and reinvest your interest while the app is closed." : "El piloto automático la necesita para ajustar tu bóveda y reinvertir tus intereses con la app cerrada."}>
        <AdvancedAutopilot />
      </Step>
      {!emailExempt && <Step n={2} done={emailDone} icon={<Mail size={15} className="shrink-0" aria-hidden />} title={en ? "Link your email" : "Vincula tu email"} why={emailDone ? session.security?.email ?? (en ? "Email linked." : "Email vinculado.") : en ? "So you can recover your account and sign in from your phone with the same wallet." : "Para recuperar tu cuenta y entrar también desde tu celular con la misma billetera."}>
        {!emailDone && <Button variant={keyDone ? "default" : "outline"} className="min-h-11 w-full" disabled={!keyDone || !session.security} onClick={() => { onLinkEmail?.(); session.security?.linkEmail(); }}>{keyDone ? (en ? "Link my email" : "Vincular mi email") : (en ? "Connect the key first" : "Primero conecta la llave")}</Button>}
        {!emailDone && session.security?.message && <p role="status" className="text-xs text-muted-foreground">{session.security.message}</p>}
      </Step>}
    </ol>
    {complete && <p role="status" className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-sm font-medium"><ShieldCheck size={18} className="shrink-0 text-success" aria-hidden />{en ? "Account activated. You can deposit now." : "Cuenta activada. Ya puedes depositar."}</p>}
    <div data-sheet-actions="" className="sticky -bottom-5 z-10 -mx-5 -mb-5 grid gap-2 border-t border-border bg-background/95 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
      <Button size="lg" disabled={!complete} onClick={onDone}>{complete ? doneLabel ?? (en ? "Continue" : "Continuar") : emailExempt ? (en ? "Connect the key to continue" : "Conecta la llave para continuar") : (en ? "Complete both steps to continue" : "Completa los dos pasos para continuar")}</Button>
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

/**
 * Sofía's Billetera welcome for own-wallet accounts without a vault: one card, one main button that follows the missing step
 * (key → email → first vault). Deposits stay behind the same activation check; this card only leads the way.
 */
export function AdvancedJourneyWelcome({ onActivate }: { onActivate: () => void }) {
  const session = useBovedaSession();
  const en = useI18n().lang === "en";
  const [open, setOpen] = useState(false);
  const setup = session.advancedSetup;
  if (!setup) return null;
  const emailExempt = isEmailExemptWallet(session.walletAddress);
  const step = advancedJourneyStep(setup);
  const rows: [AdvancedJourneyStep, string, string][] = [
    ["key", en ? "Connect your wallet's key" : "Conecta la llave de tu billetera", en ? "So Autopilot can look after your vault while the app is closed." : "Para que el piloto automático cuide tu bóveda con la app cerrada."],
    ...(emailExempt ? [] : [["email", en ? "Link your email" : "Vincula tu email", en ? "To recover your account and sign in from your phone." : "Para recuperar tu cuenta y entrar desde tu celular."] as [AdvancedJourneyStep, string, string]]),
    ["vault", en ? "Open your first vault" : "Abre tu primera bóveda", en ? "Your personal Bitcoin reserve from $20." : "Tu reserva personal de Bitcoin desde $20."],
  ];
  const order = rows.findIndex(([id]) => id === step);
  const label = step === "key" ? (en ? "Connect my key" : "Conectar mi llave") : step === "email" ? (en ? "Link my email" : "Vincular mi email") : en ? "Activate my reserve" : "Activar mi reserva";
  const act = () => { if (step === "key") setOpen(true); else if (step === "email") session.security?.linkEmail(); else onActivate(); };
  return <section data-journey="advanced" className="border-y border-sofia-text/20 bg-sofia-surface/50 py-4">
    <div className="flex items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia-text"><Headset size={22} aria-hidden /></span><div className="min-w-0"><p className="text-xs font-semibold text-sofia-text">{en ? "Hi! I'm Sophia" : "¡Hola! Soy Sofía"}</p><p className="text-xs text-muted-foreground">{en ? "I'll walk you through getting your wallet ready and opening your first smart vault." : "Te acompaño a preparar tu billetera y abrir tu primera bóveda inteligente."}</p></div></div>
    <h2 className="mt-3 font-display text-xl font-bold leading-tight">{emailExempt ? (en ? "Two steps to your first vault" : "Dos pasos para tu primera bóveda") : (en ? "Three steps to your first vault" : "Tres pasos para tu primera bóveda")}</h2>
    <ol className="mt-3 grid gap-2">{rows.map(([id, title, why], n) => {
      const done = n < order, current = n === order;
      return <li key={id} aria-current={current ? "step" : undefined} className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-xl border p-3 ${current ? "border-sofia-text/50 bg-background/60" : "border-border"}`}>
        <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-success/15 text-success" : current ? "bg-sofia-disc text-sofia-text" : "bg-muted text-muted-foreground"}`}>{done ? <CheckCircle2 size={16} /> : n + 1}</span>
        <div className="min-w-0"><p className={`text-sm font-semibold ${done || current ? "" : "text-muted-foreground"}`}>{title}{done && <span className="sr-only"> · {en ? "done" : "listo"}</span>}</p>{current && <p className="mt-0.5 text-xs leading-4 text-muted-foreground">{why}</p>}</div>
      </li>;
    })}</ol>
    <Button size="lg" className="sofia-fab mt-4 min-h-12 w-full whitespace-normal text-sofia-foreground" disabled={step === "email" && !session.security} onClick={act}><Headset size={18} className="shrink-0" aria-hidden />{label}<ArrowRight size={16} className="shrink-0" aria-hidden /></Button>
    {step === "email" && session.security?.message && <p role="status" className="mt-2 text-center text-xs text-muted-foreground">{session.security.message}</p>}
    <p className="mt-2 text-center text-xs text-muted-foreground">{step === "vault" ? (en ? "Your account is ready. Open your first vault or explore before depositing." : "Tu cuenta está lista. Abre tu primera bóveda o explora antes de depositar.") : en ? "Meanwhile you can explore and withdraw freely." : "Mientras tanto puedes explorar y retirar con libertad."}</p>
    {open && <ActivationSheet onDone={() => { setOpen(false); onActivate(); }} onClose={() => setOpen(false)} doneLabel={en ? "Activate my reserve" : "Activar mi reserva"} />}
  </section>;
}
