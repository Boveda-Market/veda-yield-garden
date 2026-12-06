import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";

export function AnalyticsConsent() {
  const { lang } = useI18n(); const en = lang === "en";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const policy = path === "/privacidad" || path === "/en/privacy";
  const [open, setOpen] = useState(false), [settings, setSettings] = useState(false), [analytics, setAnalytics] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const gpc = typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  useEffect(() => {
    const check = () => { void needsAnswer(["analytics"]).then(setOpen); setAnalytics(readChoice("analytics") === "granted"); };
    check(); return onConsentChange(check);
  }, []);
  useEffect(() => {
    if (!open || !policy || !panel.current) return;
    const element = panel.current;
    const update = () => { document.body.style.paddingBottom = `${element.offsetHeight + 16}px`; };
    update(); const observer = new ResizeObserver(update); observer.observe(element);
    return () => { observer.disconnect(); document.body.style.paddingBottom = ""; };
  }, [open, policy, settings]);
  const save = (granted: boolean) => { saveChoices({ analytics: granted ? "granted" : "denied" }); setOpen(false); setSettings(false); };
  const content = <>
    <h2 id="analytics-consent-title" className="font-display text-lg font-semibold">{en ? "Privacy preferences" : "Preferencias de privacidad"}</h2>
    <p id="analytics-consent-description" className="mt-2 text-sm leading-6 text-muted-foreground">{en ? "We count visits without identifying you. If you accept, we also measure clicks, guide usage and masked recordings, using analytics cookies. This helps us improve the site." : "Contamos visitas sin identificarte. Si aceptas, también medimos clics, uso de las guías y grabaciones con contenido oculto, mediante cookies de análisis. Esto nos ayuda a mejorar el sitio."}</p>
    <Link to={en ? "/en/privacy" : "/privacidad"} className="mt-2 inline-block text-sm text-primary underline">{en ? "Privacy policy" : "Política de privacidad"}</Link>
    {settings ? <div className="mt-4 space-y-4">
      <div className="flex justify-between gap-3 text-sm"><span>{en ? "Necessary" : "Necesarias"}</span><span className="text-muted-foreground">{en ? "Always active" : "Siempre activas"}</span></div>
      <label className="flex items-center justify-between gap-3 text-sm"><span>{en ? "Analytics · Lovable, Google Analytics and Microsoft Clarity" : "Análisis · Lovable, Google Analytics y Microsoft Clarity"}</span><Switch checked={analytics && !gpc} disabled={gpc} onCheckedChange={setAnalytics} aria-label={en ? "Allow analytics" : "Permitir análisis"} /></label>
      {gpc && <p className="text-xs text-muted-foreground">{en ? "Your browser's privacy signal applies." : "Se aplica la señal de privacidad de tu navegador."}</p>}
      <Button className="w-full" onClick={() => save(analytics && !gpc)}>{en ? "Save preferences" : "Guardar preferencias"}</Button>
    </div> : <>
      <div className="mt-4 grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => save(false)}>{en ? "Reject all" : "Rechazar todo"}</Button><Button variant="outline" onClick={() => save(true)}>{en ? "Accept all" : "Aceptar todo"}</Button></div>
      <Button variant="link" className="mt-1 w-full" onClick={() => setSettings(true)}>{en ? "Cookie settings" : "Configurar cookies"}</Button>
    </>}
  </>;
  return <>
    <footer className={`flex justify-center border-t border-border px-4 pt-2 ${/^\/(wallet|app|portfolio|mercados|invita|cuenta|seguridad|notificaciones|actividad|admin)(\/|$)/.test(path) ? "pb-24" : "pb-2"}`}><Button variant="link" className="text-xs text-muted-foreground" onClick={() => { setSettings(true); setAnalytics(readChoice("analytics") === "granted"); setOpen(true); }}>{en ? "Cookie settings" : "Configurar cookies"}</Button></footer>
    {open && policy ? <div ref={panel} className="fixed inset-x-0 bottom-0 z-[100] max-h-[70dvh] overflow-y-auto border-t border-border bg-background p-4 shadow-lg"><div className="mx-auto max-w-lg">{content}</div></div> : <Dialog.Root open={open} onOpenChange={() => {}}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm" /><Dialog.Content aria-labelledby="analytics-consent-title" aria-describedby="analytics-consent-description" onEscapeKeyDown={(e) => e.preventDefault()} onPointerDownOutside={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()} className="fixed left-1/2 top-1/2 z-[101] max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-background p-5 shadow-lg">{content}</Dialog.Content></Dialog.Portal></Dialog.Root>}
  </>;
}