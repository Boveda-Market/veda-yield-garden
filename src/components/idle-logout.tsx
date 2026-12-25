import { useEffect, useRef, useState } from "react";
import { useT, useI18n, type Lang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

export const IDLE_LIMIT_MS = 15 * 60 * 1000;
export const IDLE_WARN_MS = 60 * 1000;
const KEY = "boveda.lastActivity";
// Never wait on a slow network after waking the phone: give logout 2 s, then always leave to the login.
const leave = (onLogout: () => Promise<void>, lang: Lang) => { void Promise.race([onLogout().catch(() => {}), new Promise((r) => setTimeout(r, 2000))]).finally(() => window.location.replace(lang === "en" ? "/en/sign-in" : "/acceso")); };
const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;

// Flows that send the user to another tab (e.g. Coinbase) keep the session alive until they finish.
let externalBusy = 0;
/** Marks an external flow as running; returns a release function (safe to call more than once). */
export function holdSessionForExternalFlow(): () => void {
  externalBusy++;
  let done = false;
  return () => { if (!done) { done = true; externalBusy = Math.max(0, externalBusy - 1); try { localStorage.setItem(KEY, String(Date.now())); } catch {} } };
}
export const isExternalFlowActive = () => externalBusy > 0;

/** Signs the user out after 15 min (also when the app was closed or in background that long) without activity, warning 60 s before. Activity is shared across tabs. */
export function IdleLogout({ active, signedOut, onLogout }: { active: boolean; signedOut?: boolean; onLogout: () => Promise<void> }) {
  const t = useT();
  const { lang } = useI18n();
  const [left, setLeft] = useState<number | null>(null);
  const last = useRef(Date.now());
  useEffect(() => { if (signedOut) { try { localStorage.removeItem(KEY); } catch {} } }, [signedOut]);
  useEffect(() => {
    if (!active) { setLeft(null); return; }
    const mark = () => { const now = Date.now(); if (now - last.current < 5000) return; last.current = now; try { localStorage.setItem(KEY, String(now)); } catch {} };
    const expire = () => { setLeft(null); try { localStorage.removeItem(KEY); } catch {} leave(onLogout, lang); };
    // On reopen, a stored timestamp older than the limit means the app sat closed too long.
    let stored = 0; try { stored = Number(localStorage.getItem(KEY) ?? 0); } catch {}
    if (stored && Date.now() - stored >= IDLE_LIMIT_MS) { expire(); return; }
    last.current = Date.now(); try { localStorage.setItem(KEY, String(last.current)); } catch {}
    const onStorage = (e: StorageEvent) => { if (e.key === KEY && e.newValue) last.current = Math.max(last.current, Number(e.newValue)); };
    const tick = () => {
      if (externalBusy > 0) { last.current = Date.now(); try { localStorage.setItem(KEY, String(last.current)); } catch {} setLeft(null); return; }
      try { last.current = Math.max(last.current, Number(localStorage.getItem(KEY) ?? 0)); } catch {}
      const remaining = IDLE_LIMIT_MS - (Date.now() - last.current);
      if (remaining <= 0) { expire(); return; }
      setLeft(remaining <= IDLE_WARN_MS ? Math.ceil(remaining / 1000) : null);
    };
    EVENTS.forEach(e => window.addEventListener(e, mark, { passive: true }));
    window.addEventListener("storage", onStorage);
    const onVis = () => { if (document.visibilityState === "hidden") { try { localStorage.setItem(KEY, String(last.current)); } catch {} } else tick(); };
    document.addEventListener("visibilitychange", onVis);
    const id = window.setInterval(tick, 1000);
    return () => { EVENTS.forEach(e => window.removeEventListener(e, mark)); window.removeEventListener("storage", onStorage); document.removeEventListener("visibilitychange", onVis); window.clearInterval(id); };
  }, [active, onLogout, lang]);
  if (left === null) return null;
  const stay = () => { last.current = Date.now(); try { localStorage.setItem(KEY, String(last.current)); } catch {} setLeft(null); };
  return <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-xl">
      <Clock className="mx-auto mb-3 text-primary" size={32} />
      <h2 className="text-lg font-semibold text-foreground">{t("¿Sigues ahí?")}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{t("Por tu seguridad cerraremos tu sesión por inactividad en")} <span className="font-semibold text-foreground">{left}s</span>.</p>
      <div className="mt-5 grid gap-2">
        <Button onClick={stay}>{t("Mantener sesión abierta")}</Button>
        <Button variant="ghost" onClick={() => leave(onLogout, lang)}>{t("Cerrar sesión")}</Button>
      </div>
    </div>
  </div>;
}
