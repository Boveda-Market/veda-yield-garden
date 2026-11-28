import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Headset, X } from "lucide-react";
import { Button } from "./ui/button";
import { useI18n } from "@/lib/i18n";
import { useHideSofia } from "@/lib/preferences";
import { markOnce, SOFIA_TOUR_ACTIVE, OPEN_SOFIA } from "@/lib/sofia-controls";
import { BackToClose } from "@/lib/back-close";
import { GUIDE_OFFER_MS, SOFIA_GUIDE_AVAILABLE, SOFIA_GUIDE_OFFER_KEY, SOFIA_GUIDE_START, shouldOfferGuide, type GuideStep } from "@/lib/sofia-guide";

/** Guidance stays inside the existing sheet. It never clicks an action or edits an input. */
export function SofiaGuide({ children, steps, stage, blocked = false, className = "space-y-3", reserveClose = false }: { reserveClose?: boolean; className?: string; children: ReactNode; steps: GuideStep[]; stage: string; blocked?: boolean }) {
  const { lang } = useI18n();
  const en = lang === "en";
  const [hidden] = useHideSofia();
  const root = useRef<HTMLDivElement>(null), closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false), [offer, setOffer] = useState(false), [index, setIndex] = useState(0);
  const [available, setAvailable] = useState<GuideStep[]>([]);
  const [paused, setPaused] = useState(false);
  const measuredSteps = useRef<GuideStep[]>([]), measuredPause = useRef(false);
  const disabled = blocked || paused;
  const isTop = () => {
    const dialog = root.current?.closest("[role='dialog']");
    const top = Array.from(document.querySelectorAll("[role='dialog']:not([data-state='closed'])")).at(-1);
    return !top || top === dialog;
  };
  const activity = useRef(Date.now()), changes = useRef(0), previousStage = useRef(stage);
  const close = () => { setActive(false); setOffer(false); };
  const start = () => {
    if (disabled || !isTop() || !available.length) return;
    markOnce(SOFIA_GUIDE_OFFER_KEY, sessionStorage);
    setOffer(false); setIndex(0); setActive(true);
  };
  useEffect(() => {
    const getSteps = () => {
      const nextPause = Boolean(root.current?.querySelector("[data-sofia-stop]"));
      if (measuredPause.current !== nextPause) { measuredPause.current = nextPause; setPaused(nextPause); }
      const next = steps.filter((s) => root.current?.querySelector(s.target));
      const old = measuredSteps.current;
      if (old.length !== next.length || old.some((s, n) => s !== next[n])) { measuredSteps.current = next; setAvailable(next); }
    };
    getSteps();
    const observer = new MutationObserver(getSteps);
    if (root.current) observer.observe(root.current, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-sofia-stop"] });
    return () => observer.disconnect();
  }, [steps, stage]);
  useEffect(() => {
    if (previousStage.current !== stage) { changes.current += 1; previousStage.current = stage; setIndex(0); setOffer(false); }
    activity.current = Date.now();
  }, [stage]);
  useEffect(() => { if (disabled) close(); }, [disabled]);
  useEffect(() => {
    const listener = () => start();
    const chatting = () => close();
    window.addEventListener(SOFIA_GUIDE_START, listener);
    window.addEventListener(OPEN_SOFIA, chatting);
    window.dispatchEvent(new CustomEvent(SOFIA_GUIDE_AVAILABLE, { detail: !disabled && available.length > 0 && isTop() }));
    return () => {
      window.removeEventListener(SOFIA_GUIDE_START, listener);
      window.removeEventListener(OPEN_SOFIA, chatting);
      window.dispatchEvent(new CustomEvent(SOFIA_GUIDE_AVAILABLE, { detail: false }));
    };
  }, [disabled, available.length]);
  useEffect(() => {
    if (!active || disabled) return;
    window.dispatchEvent(new CustomEvent(SOFIA_TOUR_ACTIVE, { detail: true }));
    return () => { window.dispatchEvent(new CustomEvent(SOFIA_TOUR_ACTIVE, { detail: false })); };
  }, [active, disabled]);
  useEffect(() => {
    if (active || disabled || hidden) return;
    let offered = false;
    try { offered = sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY) === "1"; } catch { /* markOnce provides a memory fallback. */ }
    const timer = setInterval(() => {
      const el = root.current;
      const dialog = el?.closest("[role='dialog']");
      const topDialog = Array.from(document.querySelectorAll("[role='dialog']:not([data-state='closed'])")).at(-1);
      const visible = document.visibilityState === "visible" && (!topDialog || topDialog === dialog);
      if (!shouldOfferGuide({ idleMs: Date.now() - activity.current, explorations: changes.current, hidden, blocked: disabled, offered, visible }) || !available.length) return;
      if (markOnce(SOFIA_GUIDE_OFFER_KEY, sessionStorage)) { setOffer(true); offered = true; }
    }, 1000);
    return () => clearInterval(timer);
  }, [active, disabled, hidden, available.length]);
  useEffect(() => { if (!offer) return; const timer = setTimeout(() => setOffer(false), GUIDE_OFFER_MS); return () => clearTimeout(timer); }, [offer]);
  useEffect(() => {
    if (!active) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); } };
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [active]);
  const safeIndex = Math.min(index, Math.max(0, available.length - 1));
  const step = available[safeIndex];
  useEffect(() => {
    if (!active || !step || disabled) return;
    const el = root.current?.querySelector<HTMLElement>(step.target);
    if (!el) return;
    el.classList.add("sofia-guided-target");
    el.scrollIntoView?.({ block: "start", behavior: "auto" });
    return () => el.classList.remove("sofia-guided-target");
  }, [active, step, disabled]);
  return <div ref={root} data-sofia-guide-ready={!disabled && available.length > 0 ? "" : undefined} className={`min-w-0 ${className}`} onPointerDownCapture={() => { activity.current = Date.now(); setOffer(false); }} onInputCapture={() => { activity.current = Date.now(); setOffer(false); }}>
    {!disabled && available.length > 0 && <div className="sticky top-0 z-20 bg-background">
      {active && step ? <section aria-label={en ? "Tour with Sophia" : "Tour con Sofía"} className="sofia-bubble rounded-lg border border-sofia-text/30 bg-sofia-surface px-3 py-2 text-foreground">
        <BackToClose closeRef={closeRef} />
        <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold text-sofia-text"><Headset size={16} />{en ? "Sophia" : "Sofía"} · {safeIndex + 1}/{available.length}</span><Button ref={closeRef} size="icon" variant="ghost" className={`size-11 shrink-0 ${reserveClose ? "mr-10" : ""}`} onClick={close} aria-label={en ? "Close tour" : "Cerrar tour"}><X size={16} /></Button></div>
        <p className="text-xs leading-5" aria-live="polite">{en ? step.en : step.es}</p>
        <div className="mt-1 flex items-center justify-between gap-2"><Button size="icon" variant="ghost" className="size-11" disabled={index === 0} onClick={() => setIndex((n) => Math.max(0, n - 1))} aria-label={en ? "Previous step" : "Paso anterior"}><ArrowLeft size={16} /></Button><Button variant="ghost" className="min-h-11 text-xs text-sofia-text" onClick={() => safeIndex >= available.length - 1 ? close() : setIndex((n) => n + 1)}>{safeIndex >= available.length - 1 ? (en ? "Keep exploring" : "Seguir explorando") : (en ? "Next" : "Siguiente")}<ArrowRight size={16} /></Button></div>
      </section> : <div className={`flex items-center justify-end gap-2 ${reserveClose ? "pr-10" : ""}`}>
        {offer && <p className="text-xs leading-4 text-sofia-text" role="status">{en ? "Would you like me to guide you?" : "¿Te acompaño paso a paso?"}</p>}
        <Button variant="ghost" className={`min-h-11 shrink-0 gap-1.5 rounded-full border border-sofia-text/30 bg-sofia-surface px-3 text-xs font-medium text-sofia-text hover:bg-sofia-surface ${offer ? "sofia-guide-invite" : ""}`} title={en ? "Take tour with Sophia" : "Tomar tour con Sofía"} aria-label={en ? "Take tour with Sophia" : "Tomar tour con Sofía"} onClick={start}><Headset size={16} />{en ? "Sophia helps you" : "Sofía te ayuda"}</Button>
        {offer && <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={en ? "Dismiss suggestion" : "Cerrar sugerencia"} onClick={() => setOffer(false)}><X size={14} /></Button>}
      </div>}
    </div>}
    {children}
  </div>;
}
