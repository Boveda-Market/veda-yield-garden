import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BovedaSessionContext } from "@/hooks/use-boveda-session";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Compass, Headset, X } from "lucide-react";
import { Button } from "./ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useHideSofia } from "@/lib/preferences";
import { markOnce, SOFIA_TOUR_ACTIVE, OPEN_SOFIA } from "@/lib/sofia-controls";
import { guideArea, journeySource, measurementAllowed, rememberGuidance } from "@/lib/journey-attribution";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";
import { BackToClose } from "@/lib/back-close";
import { GUIDE_OFFER_MS, SOFIA_GUIDE_AVAILABLE, SOFIA_GUIDE_OFFER_KEY, SOFIA_GUIDE_START, shouldOfferGuide, type GuideStep } from "@/lib/sofia-guide";

const ORB = 60;
const FLIGHT_MS = 620;
type VisibleRect = { left: number; top: number; right: number; bottom: number; width: number; height: number };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Guidance stays inside the existing sheet. It never clicks an action or edits an input. */
export function SofiaGuide({ children, steps, stage, blocked = false, className = "space-y-3", reserveClose = false, autoStart = false, allowAutoOffer = true, onFinish, finishLabel, onClose, onArticleOpen }: { onArticleOpen?: () => void; autoStart?: boolean; allowAutoOffer?: boolean; onFinish?: () => void; finishLabel?: string; onClose?: () => void; reserveClose?: boolean; className?: string; children: ReactNode; steps: GuideStep[]; stage: string; blocked?: boolean }) {
  const { lang } = useI18n();
  const session = useContext(BovedaSessionContext);
  const automaticOffers = allowAutoOffer && (!session?.authenticated || session.beginnerGuides === true);
  const navigate = useNavigate();
  const en = lang === "en";
  const [hidden] = useHideSofia();
  const root = useRef<HTMLDivElement>(null), closeRef = useRef<HTMLButtonElement>(null);
  const swipeX = useRef<number | null>(null);
  const [active, setActive] = useState(false), [offer, setOffer] = useState(false), [index, setIndex] = useState(0);
  const [available, setAvailable] = useState<GuideStep[]>([]);
  const [paused, setPaused] = useState(false);
  const [flying, setFlying] = useState(true);
  const [rect, setRect] = useState<VisibleRect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const [sheetScroll, setSheetScroll] = useState(0);
  const measuredSteps = useRef<GuideStep[]>([]), measuredPause = useRef(false);
  const disabled = blocked || paused;
  const isTop = () => {
    const dialog = root.current?.closest("[role='dialog']");
    const top = Array.from(document.querySelectorAll("[role='dialog']:not([data-state='closed'])")).at(-1);
    return !top || top === dialog || Boolean(dialog?.contains(top ?? null));
  };
  const activity = useRef(Date.now()), changes = useRef(0), previousStage = useRef(stage);
  const close = () => { setActive(false); setOffer(false); };
  // The screen that started the guide may hand the person somewhere else when they dismiss it on purpose.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const measurable = measurementAllowed() && !isTestAccount(session) && !(session && isOperatorSession(session));
  const dismiss = () => {
    if (measurable) { const properties = { action: "closed", guide: guideArea(stage), source: journeySource(window.location.pathname), step: index + 1, entry: "manual" }; window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); }
    close(); onCloseRef.current?.();
  };
  const start = (entry = "manual") => {
    if (disabled || !isTop() || !available.length) return;
    if (measurable) {
      const source = journeySource(window.location.pathname);
      rememberGuidance(source, false, !!session?.authenticated);
      const properties = { action: "started", guide: guideArea(stage), source, step: 1, entry };
      window.__lovableEvents?.track?.("project.sofia_tour_action", properties);
      window.gtag?.("event", "sofia_tour_action", properties);
      window.clarity?.("set", "sofia_guided", "yes");
      window.clarity?.("event", "sofia_tour_started");
    }
    markOnce(SOFIA_GUIDE_OFFER_KEY, sessionStorage);
    setOffer(false); setIndex(0); setActive(true);
  };
  const startedStage = useRef<string | null>(null);
  useEffect(() => {
    if (!autoStart || disabled || !available.length || startedStage.current === stage || !isTop()) return;
    startedStage.current = stage;
    start("automatic");
  }, [autoStart, disabled, available.length, stage]); // An explicit connected-tour handoff, not an idle offer.
  const go = (direction: number) => {
    const next = clamp(index + direction, 0, Math.max(0, available.length - 1));
    if (next === index) return;
    if (measurable) { const properties = { action: "step", guide: guideArea(stage), source: journeySource(window.location.pathname), step: next + 1, entry: "manual" }; window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); }
    setIndex(next);
  };
  const finish = () => {
    if (measurable) { rememberGuidance(journeySource(window.location.pathname), true, !!session?.authenticated); const properties = { action: "completed", guide: guideArea(stage), source: journeySource(window.location.pathname), step: index + 1, entry: "manual" }; window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); }
    close(); if (onFinish) onFinish(); else if (available[index]?.portfolio) void navigate({ to: "/portfolio" });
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
    if (active || disabled || hidden || !automaticOffers) return;
    let offered = false;
    try { offered = sessionStorage.getItem(SOFIA_GUIDE_OFFER_KEY) === "1"; } catch { /* markOnce provides a memory fallback. */ }
    const timer = setInterval(() => {
      const el = root.current;
      const dialog = el?.closest("[role='dialog']");
      const topDialog = Array.from(document.querySelectorAll("[role='dialog']:not([data-state='closed'])")).at(-1);
      const visible = document.visibilityState === "visible" && (!topDialog || topDialog === dialog || Boolean(dialog?.contains(topDialog)));
      if (!shouldOfferGuide({ idleMs: Date.now() - activity.current, explorations: changes.current, hidden, blocked: disabled, offered, visible }) || !available.length) return;
      if (markOnce(SOFIA_GUIDE_OFFER_KEY, sessionStorage)) { setOffer(true); offered = true; }
    }, 1000);
    return () => clearInterval(timer);
  }, [active, disabled, hidden, available.length, automaticOffers]);
  useEffect(() => { if (!offer) return; const timer = setTimeout(() => setOffer(false), GUIDE_OFFER_MS); return () => clearTimeout(timer); }, [offer]);
  useEffect(() => {
    if (!active) return;
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); dismiss(); }
      if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
    };
    document.addEventListener("keydown", keys, true);
    return () => document.removeEventListener("keydown", keys, true);
  }, [active, available.length]);
  useEffect(() => {
    if (!active || disabled) return;
    setFlying(true);
    const timer = window.setTimeout(() => setFlying(false), FLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [active, index, disabled]);

  const safeIndex = Math.min(index, Math.max(0, available.length - 1));
  const step = available[safeIndex];
  useEffect(() => {
    if (!active || !step || disabled) return;
    const el = root.current?.querySelector<HTMLElement>(step.target);
    if (!el) return;
    el.classList.add("sofia-guided-target");
    return () => el.classList.remove("sofia-guided-target");
  }, [active, step, disabled]);
  useLayoutEffect(() => {
    if (!active || !step || disabled) return;
    const el = root.current?.querySelector<HTMLElement>(step.target);
    if (!el) return;
    const sheet = root.current?.closest<HTMLElement>("[role='dialog']") ?? null;
    const measure = () => {
      const hostRect = sheet?.getBoundingClientRect();
      const w = sheet?.clientWidth || window.innerWidth;
      const h = sheet?.clientHeight || window.innerHeight;
      const baseX = hostRect?.left ?? 0, baseY = hostRect?.top ?? 0;
      const raw = el.getBoundingClientRect();
      const left = clamp(raw.left - baseX, 0, w), right = clamp(raw.right - baseX, 0, w);
      const top = clamp(raw.top - baseY, 0, h), bottom = clamp(raw.bottom - baseY, 0, h);
      setVp({ w, h });
      setSheetScroll(sheet?.scrollTop ?? 0);
      setRect(right > left && bottom > top ? { left, top, right, bottom, width: right - left, height: bottom - top } : null);
    };
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const viewportHeight = sheet?.clientHeight || window.innerHeight;
    const block = el.getBoundingClientRect().height > viewportHeight * 0.45 ? "start" : "center";
    el.scrollIntoView?.({ block, behavior: reduced ? "auto" : "smooth" });
    measure();
    const timers = [60, 260, FLIGHT_MS].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    sheet?.addEventListener("scroll", measure, { passive: true });
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      sheet?.removeEventListener("scroll", measure);
    };
  }, [active, step, disabled]);

  const sheet = active ? root.current?.closest<HTMLElement>("[role='dialog']") ?? null : null;
  let overlay: ReactNode = null;
  if (active && step && !disabled && vp.w > 0 && typeof document !== "undefined") {
    const pad = 12;
    const orbX = rect ? clamp(rect.left + rect.width / 2 - ORB / 2, 26, Math.max(26, vp.w - ORB - 26)) : Math.max(26, vp.w - ORB - 26);
    const aboveSpace = rect ? rect.top - pad : 0;
    const belowSpace = rect ? vp.h - rect.bottom - pad : 0;
    // Give the explanation the larger side of the target; the orb travels to the opposite edge.
    // This keeps Next/Finish visible instead of trapping them in a tiny scrolling bubble.
    const lower = rect ? aboveSpace > belowSpace : true;
    const desiredOrbY = rect ? (lower ? rect.bottom + 10 : rect.top - ORB - 10) : vp.h - ORB - 96;
    const orbY = clamp(desiredOrbY, 18, Math.max(18, vp.h - ORB - 18));
    const cardW = Math.min(320, vp.w - pad * 2);
    const cardX = clamp(orbX + ORB / 2 - cardW / 2, pad, Math.max(pad, vp.w - cardW - pad));
    const nameFlip = orbX + ORB + 62 > vp.w - pad;
    // A tall target can leave less room than the header and controls alone need.
    // In that case overlap part of the target, never the explanation with its footer.
    const minCardHeight = Math.min(260, vp.h - pad * 2);
    const cardStyle: CSSProperties = lower
      ? { left: cardX, width: cardW, bottom: clamp(vp.h - (rect?.top ?? orbY + ORB) + 10, pad, vp.h - pad - minCardHeight), maxHeight: Math.min(vp.h - pad * 2, Math.max(minCardHeight, aboveSpace - 10)) }
      : { left: cardX, width: cardW, top: clamp((rect?.bottom ?? orbY + ORB) + 10, pad, vp.h - pad - minCardHeight), maxHeight: Math.min(vp.h - pad * 2, Math.max(minCardHeight, belowSpace - 10)) };
    const dimPath = `M0 0H${vp.w}V${vp.h}H0Z` + (rect ? `M${rect.left} ${rect.top}H${rect.right}V${rect.bottom}H${rect.left}Z` : "");
    const text = en ? step.en : step.es;
    const words = text.split(" ");
    const last = safeIndex >= available.length - 1;
    const overlayStyle: CSSProperties = sheet
      ? { position: "absolute", left: 0, top: sheetScroll, width: vp.w, height: vp.h }
      : { position: "fixed", inset: 0 };
    overlay = createPortal(
      <div data-sofia-guide-overlay className="pointer-events-none z-[60] overflow-hidden" role="dialog" aria-modal="true" aria-label={en ? "Tour with Sophia" : "Tour con Sofía"} style={overlayStyle}>
        <BackToClose closeRef={closeRef} />
        <svg className="sofia-dimmer pointer-events-none absolute inset-0 size-full" viewBox={`0 0 ${vp.w} ${vp.h}`} preserveAspectRatio="none" aria-hidden>
          <path className="pointer-events-auto" d={dimPath} fillRule="evenodd" onClick={dismiss} />
        </svg>
        {rect && <div className="sofia-spot pointer-events-none absolute rounded-2xl transition-all duration-500" style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }} />}
        <div data-sofia-orb className="sofia-orb pointer-events-none absolute" style={{ left: orbX, top: orbY, width: ORB, height: ORB }} aria-hidden>
          <span className="sofia-halo absolute inset-[-16px] rounded-full" />
          <span className="sofia-beacon" /><span className="sofia-beacon" />
          <span className="sofia-orbit absolute inset-[-12px]"><i /><i /><i /></span>
          <span key={`b${safeIndex}`} className="sofia-burst absolute inset-0">{[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <i key={n} style={{ "--a": `${n * 45}deg` } as CSSProperties} />)}</span>
          <span key={`s${safeIndex}`} className={`sofia-fab sofia-core sofia-body grid size-full place-items-center rounded-full text-sofia-foreground ${flying ? "sofia-spin" : ""}`}><Headset size={28} /></span>
          <span className={`sofia-name rounded-full px-2 py-0.5 text-[10px] font-bold text-sofia-foreground ${nameFlip ? "sofia-name-flip" : ""}`}>{en ? "Sophia" : "Sofía"}</span>
        </div>
        {!flying && <div key={safeIndex}
          className="sofia-bubble pointer-events-auto absolute flex flex-col overflow-hidden rounded-3xl border border-sofia-text/30 bg-card p-3 text-card-foreground shadow-xl"
          style={cardStyle}
          onTouchStart={(event) => { swipeX.current = event.touches[0]?.clientX ?? null; }}
          onTouchEnd={(event) => { const x = event.changedTouches[0]?.clientX; if (swipeX.current != null && x != null && Math.abs(x - swipeX.current) > 50) go(x < swipeX.current ? 1 : -1); swipeX.current = null; }}>
          <div className="flex shrink-0 items-center gap-2">
            <p className="min-w-0 flex-1 text-xs"><span className="font-semibold text-sofia-text">{en ? "Sophia" : "Sofía"}</span> <span className="text-muted-foreground">· {safeIndex + 1}/{available.length}</span></p>
            <Button ref={closeRef} type="button" variant="ghost" size="icon" onClick={dismiss} aria-label={en ? "Close tour" : "Cerrar tour"} className="size-11 shrink-0 text-muted-foreground"><X size={18} /></Button>
          </div>
          <p className="mt-1 min-h-0 overflow-y-auto text-[15px] font-medium leading-6" aria-live="polite">{words.map((word, n) => <span key={n} className="sofia-word" style={{ animationDelay: `${n * 45}ms` }}>{word} </span>)}</p>
          {(() => { const href = root.current?.querySelector(step.target)?.getAttribute("data-sofia-link"); return href === "apr" ? <Link to={en ? "/en/blog/why-is-the-apr-so-high" : "/blog/por-que-el-apr-es-tan-alto"} onClick={(event) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { if (measurable) { const properties = { action: "article", guide: guideArea(stage), source: journeySource(window.location.pathname), step: safeIndex + 1, entry: "manual" }; window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); } onArticleOpen?.(); } }} className="mt-1 self-start text-xs text-muted-foreground underline underline-offset-4 hover:text-sofia-text">{en ? "See more" : "Ver más"} →</Link> : null; })()}
          <div className="-mx-3 -mb-3 mt-3 flex shrink-0 items-center gap-2 rounded-b-3xl bg-card px-3 pb-3 pt-2">
            <div className="flex flex-1 gap-1" aria-label={`${safeIndex + 1}/${available.length}`}>{available.map((item, n) => <span key={n} className={`h-1.5 rounded-full transition-all duration-300 ${n === safeIndex ? "w-5 bg-sofia-text" : "w-1.5 bg-muted-foreground/30"}`} />)}</div>
            {safeIndex > 0 && <Button type="button" size="sm" variant="ghost" className="min-h-11 min-w-11" onClick={() => go(-1)} aria-label={en ? "Back" : "Atrás"}><ArrowLeft size={16} /></Button>}
            <Button type="button" size="sm" className="min-h-11 whitespace-normal font-bold" onClick={last ? finish : () => go(1)}>
              {last && finishLabel ? <>{finishLabel}<ArrowRight size={16} /></> : last && step.portfolio ? <>{en ? "See My Portfolio" : "Ver Mi Portafolio"}<ArrowRight size={16} /></> : last ? <><Compass size={16} />{en ? "Keep exploring" : "Seguir explorando"}</> : <>{en ? "Next" : "Siguiente"}<ArrowRight size={16} /></>}
            </Button>
          </div>
        </div>}
      </div>, sheet ?? document.body);
  }

  return <div ref={root} data-sofia-guide-ready={!disabled && available.length > 0 ? "" : undefined} className={`min-w-0 ${className}`} onPointerDownCapture={() => { activity.current = Date.now(); setOffer(false); }} onInputCapture={() => { activity.current = Date.now(); setOffer(false); }}>
    {!disabled && available.length > 0 && !active && <div className="sticky top-0 z-20 bg-background">
      <div className={`flex items-center justify-end gap-2 ${reserveClose ? "pr-10" : ""}`}>
        {offer && <p className="text-xs leading-4 text-sofia-text" role="status">{en ? "Would you like me to guide you?" : "¿Te acompaño paso a paso?"}</p>}
        <Button variant="ghost" className={`min-h-11 shrink-0 gap-1.5 rounded-full border border-sofia-text/30 bg-sofia-surface px-3 text-xs font-medium text-sofia-text hover:bg-sofia-surface ${offer ? "sofia-guide-invite" : ""}`} title={en ? "Take tour with Sophia" : "Tomar tour con Sofía"} aria-label={en ? "Take tour with Sophia" : "Tomar tour con Sofía"} onClick={() => start()}><Headset size={16} />{en ? "Sophia helps you" : "Sofía te ayuda"}</Button>
        {offer && <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={en ? "Dismiss suggestion" : "Cerrar sugerencia"} onClick={() => setOffer(false)}><X size={14} /></Button>}
      </div>
    </div>}
    {children}
    {overlay}
  </div>;
}
