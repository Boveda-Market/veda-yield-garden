import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";

export const OPEN_COOKIE_SETTINGS = "boveda:open-cookie-settings";

export function AnalyticsConsent() {
  const { lang } = useI18n(); const en = lang === "en";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const policy = path === "/privacidad" || path === "/en/privacy";
  const [open, setOpen] = useState(false), [settings, setSettings] = useState(false), [analytics, setAnalytics] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const gpc = typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  useEffect(() => {
    const check = () => { void needsAnswer(["analytics"]).then(setOpen); setAnalytics(readChoice("analytics") === "granted"); };
    check();
    const openSettings = () => { setSettings(true); setAnalytics(readChoice("analytics") === "granted"); setOpen(true); };
    window.addEventListener(OPEN_COOKIE_SETTINGS, openSettings);
    const off = onConsentChange(check);
    return () => { off(); window.removeEventListener(OPEN_COOKIE_SETTINGS, openSettings); };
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
    <h2 id="analytics-consent-title" className="font-display text-base font-semibold">{en ? "Privacy preferences" : "Preferencias de privacidad"}</h2>
    <p id="analytics-consent-description" className="mt-1 text-sm leading-5 text-muted-foreground">{en ? "We use analytics cookies to improve the app, without identifying you." : "Usamos cookies de análisis para mejorar la app, sin identificarte."}</p>
    <Link to={en ? "/en/privacy" : "/privacidad"} className="mt-2 inline-block text-sm text-primary underline">{en ? "Privacy policy" : "Política de privacidad"}</Link>
    {settings ? <div className="mt-4 space-y-4">
      <div className="flex justify-between gap-3 text-sm"><span>{en ? "Necessary" : "Necesarias"}</span><span className="text-muted-foreground">{en ? "Always active" : "Siempre activas"}</span></div>
      <label className="flex items-center justify-between gap-3 text-sm"><span>{en ? "Analytics · Lovable, Google Analytics and Microsoft Clarity" : "Análisis · Lovable, Google Analytics y Microsoft Clarity"}</span><Switch checked={analytics && !gpc} disabled={gpc} onCheckedChange={setAnalytics} aria-label={en ? "Allow analytics" : "Permitir análisis"} /></label>
      {gpc && <p className="text-xs text-muted-foreground">{en ? "Your browser's privacy signal applies." : "Se aplica la señal de privacidad de tu navegador."}</p>}
      <Button className="w-full" onClick={() => save(analytics && !gpc)}>{en ? "Save preferences" : "Guardar preferencias"}</Button>
    </div> : <>
      <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => save(false)}>{en ? "Reject" : "Rechazar"}</Button><Button onClick={() => save(true)}>{en ? "Accept" : "Aceptar"}</Button></div>
      <Button variant="link" className="mt-1 w-full" onClick={() => setSettings(true)}>{en ? "Cookie settings" : "Configurar cookies"}</Button>
    </>}
  </>;
  return open ? <div ref={panel} role="region" aria-labelledby="analytics-consent-title" className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-[100] mx-auto max-h-[60dvh] max-w-md overflow-y-auto rounded-2xl border border-border bg-background/95 p-4 shadow-lg backdrop-blur-sm sm:bottom-4">{content}</div> : null;
}
