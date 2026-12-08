import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bitcoin, Bot, Compass, Fingerprint, Headset, KeyRound, X, LayoutDashboard, PieChart, ShieldCheck, Sparkles, Wallet, Zap } from "lucide-react";
import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionSheetContent } from "@/components/ui/action-sheet";
import { Button } from "@/components/ui/button";
import { LoginSheet } from "@/components/login-nudge";
import { InstallAppButton } from "@/components/install-app";
import { useI18n, useT } from "@/lib/i18n";
import { useTourBannerDismissed } from "@/lib/preferences";
import { markOnce, SOFIA_TOUR_ACTIVE, TOUR_CANCEL_KEY } from "@/lib/sofia-controls";
import { notify } from "@/lib/notify";
import { BackToClose } from "@/lib/back-close";
import { journeySource, measurementAllowed, rememberGuidance } from "@/lib/journey-attribution";
import { useHostedSession } from "@/lib/session-host";
import { isTestAccount } from "@/lib/test-account";
import { isOperatorSession } from "@/lib/operators";

type Step = { key: string; icon: typeof Wallet; tone: "btc" | "met" | "trump"; area: string; title: string; body: string; note?: string; mock: () => React.ReactNode };

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="tour-tag rounded-full px-2 py-0.5 text-[10px] font-semibold">{children}</span>;
}

/** Illustrative mock cards: example numbers, clearly labeled, never live data. */
function VaultMock() {
  const t = useT();
  return <div className="space-y-2"><div className="flex items-center justify-between"><span className="flex items-center gap-2 font-display font-bold"><Bitcoin size={18} className="tour-ink" />{t("Bóveda Bitcoin")}</span><Tag>{t("Piloto Automático")}</Tag></div>
    <div className="grid grid-cols-2 gap-2 text-left"><div className="tour-cell rounded-xl p-2"><p className="text-[10px] text-muted-foreground">{t("Rendimiento estimado")}</p><p className="font-display text-lg font-bold tour-ink">18.4%</p></div><div className="tour-cell rounded-xl p-2"><p className="text-[10px] text-muted-foreground">{t("Monedas del pool")}</p><p className="font-display text-lg font-bold">BTC / $</p></div></div>
    <div className="tour-cta rounded-xl py-2 text-center text-sm font-bold">{t("Depositar")}</div></div>;
}
function PredictMock() {
  const t = useT();
  return <div className="space-y-2"><div className="flex items-center justify-between text-sm"><span className="font-display font-bold">BTC · 15 min</span><Tag>04:32</Tag></div>
    <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="tour-up h-full w-[58%]" /></div>
    <div className="grid grid-cols-2 gap-2"><div className="tour-up rounded-xl py-3 text-center font-bold">{t("Sube")} 58%</div><div className="tour-down rounded-xl py-3 text-center font-bold">{t("Baja")} 42%</div></div></div>;
}
function PortfolioMock() {
  const t = useT();
  return <div className="space-y-2"><svg viewBox="0 0 200 48" className="h-12 w-full" aria-hidden><polyline points="0,40 30,34 60,36 90,24 120,26 150,14 200,8" fill="none" className="tour-line" strokeWidth="3" strokeLinecap="round" /></svg>
    <div className="grid grid-cols-2 gap-2 text-left"><div className="tour-cell rounded-xl p-2"><p className="text-[10px] text-muted-foreground">{t("Dinero trabajando")}</p><p className="font-display font-bold">$500.00</p></div><div className="tour-cell rounded-xl p-2"><p className="text-[10px] text-muted-foreground">{t("Ganancias cosechadas")}</p><p className="font-display font-bold tour-ink">+$12.40</p></div></div>
    <div className="tour-cta rounded-xl py-2 text-center text-sm font-bold">{t("Cosechar")}</div></div>;
}
function WalletMock() {
  const t = useT();
  return <div className="space-y-2 text-left"><p className="text-[10px] text-muted-foreground">{t("Dólares disponibles")}</p><p className="font-display text-2xl font-bold">$250.00</p>
    <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">{["Añadir fondos", "Cambiar", "Retirar"].map((l) => <div key={l} className="tour-cell rounded-xl py-2">{t(l)}</div>)}</div></div>;
}
function SafetyMock() {
  const t = useT();
  const rows: [typeof Wallet, string][] = [[Fingerprint, "Google, huella o Face ID"], [KeyRound, "Solo tú firmas cada operación"], [ShieldCheck, "Bóveda Market no custodia tus fondos"]];
  return <ul className="space-y-2 text-left">{rows.map(([I, l]) => <li key={l} className="tour-cell flex items-center gap-2 rounded-xl p-2 text-sm font-semibold"><I size={18} className="tour-ink shrink-0" />{t(l)}</li>)}</ul>;
}

const STEPS: Step[] = [
  { key: "vaults", icon: LayoutDashboard, tone: "btc", area: "Bóvedas", title: "Tus dólares digitales, con una estrategia", body: "Elige una bóveda inteligente o combina Bitcoin y TRUMP con el reparto que prefieras. Los intereses dependen de la actividad del mercado y el valor puede cambiar. Tú tienes el control.", mock: VaultMock },
  { key: "markets", icon: Zap, tone: "trump", area: "Doble o Nada", title: "¿Sube o baja en 15 minutos?", body: "Rondas relámpago sobre Bitcoin, Ethereum y Solana. Eliges en dólares, sin comprar la moneda, y la ronda se resuelve sola. Si aciertas, cobras tu premio en tu cuenta.", mock: PredictMock },
  { key: "portfolio", icon: PieChart, tone: "met", area: "Mi Portafolio", title: "Tu centro de control", body: "Ves cuánto depositaste, cuánto tienes hoy y cuánto has ganado. Cosechas tus intereses cuando quieras o los dejas crecer.", mock: PortfolioMock },
  { key: "wallet", icon: Wallet, tone: "btc", area: "Billetera", title: "Entras y sales solo en dólares", body: "1 dólar digital vale 1 dólar. Recargas con tarjeta, Apple Pay o Coinbase, y retiras a tu banco cuando quieras, sin plazos.", note: "Sujeto a verificación de identidad.", mock: WalletMock },
  { key: "safety", icon: ShieldCheck, tone: "trump", area: "Seguridad", title: "Tu dinero, bajo tu control", body: "Sin frases secretas en papel. Entras con Google o tu huella, y nadie puede mover un centavo sin tu firma. Los intereses son variables y puedes perder capital.", mock: SafetyMock },
];

export function AppTour({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [login, setLogin] = useState(false);
  const [x0, setX0] = useState<number | null>(null);
  const step = STEPS[i] ?? STEPS[0]!;
  const last = i === STEPS.length - 1;
  const Icon = step.icon;
  const Mock = step.mock;
  const go = (d: number) => setI((n) => Math.min(STEPS.length - 1, Math.max(0, n + d)));
  return <>
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setI(0); }}>
      <ActionSheetContent>
        <div className="flex gap-1 pr-10" aria-hidden>{STEPS.map((s, n) => <span key={s.key} className={`h-1.5 flex-1 rounded-full ${n <= i ? `tour-bar-${STEPS[n]!.tone}` : "bg-muted"}`} />)}</div>
        <div className={`tour-card tour-${step.tone} mt-3 rounded-3xl p-4`} onTouchStart={(e) => setX0(e.touches[0]?.clientX ?? null)} onTouchEnd={(e) => { const x = e.changedTouches[0]?.clientX; if (x0 != null && x != null && Math.abs(x - x0) > 50) go(x < x0 ? 1 : -1); setX0(null); }}>
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide tour-ink"><Icon size={14} />{t(step.area)} · {i + 1}/{STEPS.length}</p>
          <div key={step.key} className="tour-mock rounded-2xl p-3 animate-in fade-in zoom-in-95 duration-300"><Mock /></div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">{t("Ejemplo ilustrativo, no son datos reales")}</p>
        </div>
        <DialogTitle className="mt-3 font-display text-xl">{t(step.title)}</DialogTitle>
        <DialogDescription className="text-sm leading-6">{t(step.body)}</DialogDescription>
        {step.note && <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground"><ShieldCheck size={14} className="mt-0.5 shrink-0 tour-ink" />{t(step.note)}</p>}
        {last ? <div className="mt-3 grid gap-2">
          <Button size="lg" className="h-12 w-full text-base font-bold" onClick={() => setLogin(true)}><Sparkles size={18} />{t("Comenzar: crear mi cuenta")}</Button>
          <Button size="lg" variant="outline" className="w-full" onClick={() => onOpenChange(false)}><Compass size={18} />{t("Explorar la app por mi cuenta")}</Button>
          <InstallAppButton className="flex h-10 items-center justify-center gap-2 text-sm text-primary underline underline-offset-4" />
        </div> : <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
          <Button size="lg" variant="outline" disabled={i === 0} onClick={() => go(-1)} aria-label={t("Atrás")}><ArrowLeft size={18} /></Button>
          <Button size="lg" className="w-full font-bold" onClick={() => go(1)}>{t("Siguiente")}<ArrowRight size={18} /></Button>
        </div>}
        {!last && <button type="button" onClick={() => setLogin(true)} className="mt-1 h-10 w-full text-center text-sm text-muted-foreground underline underline-offset-4">{t("Ya me convencí: crear cuenta")}</button>}
      </ActionSheetContent>
    </Dialog>
    <LoginSheet open={login} onOpenChange={(o) => { setLogin(o); if (o) onOpenChange(false); }} />
  </>;
}

export type Station = { target: string | null; tone: "btc" | "met" | "trump"; area: string; text: string; note?: string; login?: string; article?: { es: "/blog/seguridad-defi-perdida-impermanente-llaves"; en: "/en/blog/defi-safety-impermanent-loss-wallet-keys"; label: string } };
const STATIONS: Station[] = [
  { target: "[data-tour='strategy']", tone: "btc", area: "Bóvedas", text: "Combina Bitcoin y TRUMP en una estrategia. Puedes elegir el reparto; si no lo cambias, será 50/50. Las dos bóvedas se manejan juntas; los intereses son variables." },
  { target: "[data-tour='individual-vaults']", tone: "btc", area: "Bóvedas individuales", text: "Estas son las bóvedas individuales. Toca la que te interese para ver sus detalles y elegir cuánto depositar. A diferencia de la estrategia combinada, cada una se maneja por separado; su valor puede cambiar." },
  { target: "[data-tour='guides']", tone: "met", area: "Guías", text: "Aquí tienes guías paso a paso: cómo recargar dólares con tarjeta o banco, cómo retirar y cómo proteger tu cuenta. Consúltalas cuando tengas cualquier duda." },
  { target: "[data-tour='markets']", tone: "trump", area: "Doble o Nada", text: "¿Crees que eres bueno adivinando el precio de Bitcoin? En Doble o Nada puedes multiplicar tu jugada en una sola ronda de 5 minutos: pronosticas si el precio sube o baja y cobras si aciertas. El premio depende de las probabilidades al entrar." },
  { target: "[data-tour='portfolio']", tone: "met", area: "Mi Portafolio", text: "Aquí aparecen tus nuevas bóvedas y estrategias cuando se confirman. Revisa su valor, añade dólares, cosecha o retira; las dos bóvedas de una estrategia se manejan juntas." },
  { target: "[data-tour='wallet']", tone: "btc", area: "Billetera", text: "Tus dólares listos para usar: añade fondos con tarjeta o banco y retira a tu cuenta sin plazos.", note: "Sujeto a verificación de identidad." },
];
const ORB = 60;

/** Sofía flies like a fairy guide between real screen areas and speaks one short sentence per station. */
export function SofiaTour({ open, onClose, stations = STATIONS, onFinish, finishLabel, initialStep = 0, onArticleOpen, guideName = "catalog" }: { guideName?: "reserve" | "catalog"; open: boolean; onClose: () => void; stations?: Station[]; onFinish?: () => void; finishLabel?: string; initialStep?: number; onArticleOpen?: (step: number) => void }) {
  const t = useT();
  const { lang } = useI18n();
  const [i, setI] = useState(0);
  const [flying, setFlying] = useState(true);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [navRect, setNavRect] = useState<DOMRect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const x0 = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Latched: once a station's text does not fit, the card keeps the extra room for that station.
  const [needsRoom, setNeedsRoom] = useState(false);
  const session = useHostedSession();
  const measurable = measurementAllowed() && !isTestAccount(session) && !(session && isOperatorSession(session));
  const observedOpen = useRef(false);
  useEffect(() => {
    if (!open) { observedOpen.current = false; return; }
    if (observedOpen.current || !measurable) return;
    observedOpen.current = true;
    const source = journeySource(window.location.pathname);
    rememberGuidance(source, false, !!session?.authenticated);
    const properties = { action: "started", guide: guideName, source, step: initialStep + 1, entry: initialStep > 0 ? "resume" : "manual" };
    window.__lovableEvents?.track?.("project.sofia_tour_action", properties);
    window.gtag?.("event", "sofia_tour_action", properties);
    window.clarity?.("set", "sofia_guided", "yes");
    window.clarity?.("event", "sofia_tour_started");
  }, [open, initialStep, guideName, measurable]);
  const st = stations[i] ?? stations[0];
  const last = i === stations.length - 1;
  const [loginOpen, setLoginOpen] = useState(false);
  useEffect(() => { if (open) setI(Math.min(stations.length - 1, Math.max(0, initialStep))); }, [open, initialStep, stations.length]);
  const close = (completed = false) => {
    if (measurable) {
      const source = journeySource(window.location.pathname);
      if (completed) rememberGuidance(source, true, !!session?.authenticated);
      const properties = { action: completed ? "completed" : "closed", guide: guideName, source, step: i + 1, entry: "manual" };
      window.__lovableEvents?.track?.("project.sofia_tour_action", properties);
      window.gtag?.("event", "sofia_tour_action", properties);
    }
    if (!completed && markOnce(TOUR_CANCEL_KEY, localStorage)) {
      notify("info", t("Tour cerrado"), t("Puedes tomarlo desde el menú: Tomar tour."));
    }
    setI(0); onClose();
  };
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent(SOFIA_TOUR_ACTIVE, { detail: true }));
    return () => { window.dispatchEvent(new CustomEvent(SOFIA_TOUR_ACTIVE, { detail: false })); };
  }, [open]);
  const selectStep = (index: number) => {
    const next = Math.min(stations.length - 1, Math.max(0, index));
    if (next === i) return;
    if (measurable) {
      const properties = { action: "step", guide: guideName, source: journeySource(window.location.pathname), step: next + 1, entry: "manual" };
      window.__lovableEvents?.track?.("project.sofia_tour_action", properties);
      window.gtag?.("event", "sofia_tour_action", properties);
    }
    setI(next);
  };
  const go = (d: number) => selectStep(i + d);
  useEffect(() => { if (!open) return; setFlying(true); const id = window.setTimeout(() => setFlying(false), 620); return () => window.clearTimeout(id); }, [open, i]);
  useEffect(() => { setNeedsRoom(false); }, [i, open]);
  useEffect(() => {
    // The bubble only exists once Sofía stops flying, so measuring earlier finds no element.
    if (!open || flying || needsRoom) return;
    const id = window.setTimeout(() => {
      const el = bodyRef.current;
      if (el && el.scrollHeight - el.clientHeight > 2) setNeedsRoom(true);
    }, 80);
    return () => window.clearTimeout(id);
  }, [open, i, flying, needsRoom, st?.text]);
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      const el = st?.target ? document.querySelector(st.target) ?? document.querySelector("[data-tour='vaults']") : null;
      setRect(el ? el.getBoundingClientRect() : null);
      setNavRect(document.querySelector("[data-tour='vaults']")?.closest("nav")?.getBoundingClientRect() ?? null);
    };
    const el = st?.target ? document.querySelector(st.target) : null;
    if (el && !el.closest("nav")) el.scrollIntoView({ block: el.getBoundingClientRect().height > window.innerHeight * 0.45 ? "start" : "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    measure();
    const id = window.setTimeout(measure, 400);
    window.addEventListener("resize", measure); window.addEventListener("scroll", measure, true);
    return () => { window.clearTimeout(id); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [open, i, st?.target]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  if (!open || typeof document === "undefined" || !vp.w || !st) return <LoginSheet open={loginOpen} onOpenChange={setLoginOpen} />;
  const pad = 12;
  // Keep the orb far enough from the edges that its expanding beacon rings never get clipped.
  const orbX = rect ? Math.min(vp.w - ORB - 26, Math.max(26, rect.left + rect.width / 2 - ORB / 2)) : vp.w - ORB - 26;
  const usableHeight = navRect && navRect.top > 0 ? Math.min(vp.h, navRect.top) : vp.h;
  const targetTop = Math.max(pad, Math.min(usableHeight - pad, rect?.top ?? usableHeight / 2));
  const targetBottom = Math.max(pad, Math.min(usableHeight - pad, rect?.bottom ?? usableHeight / 2));
  const aboveSpace = targetTop - pad;
  const belowSpace = usableHeight - targetBottom - pad;
  const lower = rect ? aboveSpace > belowSpace : true;
  const desiredOrbY = rect ? (lower ? targetBottom + 10 : targetTop - ORB - 10) : vp.h - ORB - 96;
  const orbY = Math.min(usableHeight - ORB - 26, Math.max(26, desiredOrbY));
  // A tall target at the viewport edge leaves no safe orbit: keep the spotlight,
  // rather than clamping the headset over the user's headline or controls.
  const showOrb = !rect || (desiredOrbY >= 26 && desiredOrbY + ORB <= usableHeight - 26);
  const cardW = Math.min(320, vp.w - pad * 2);
  const cardX = Math.min(vp.w - cardW - pad, Math.max(pad, orbX + ORB / 2 - cardW / 2));
  // Sofía's name tag flips to the left when the orb sits near the right edge.
  const nameFlip = orbX + ORB + 62 > vp.w - pad;
  // Tall cards may fill the screen: overlap the spotlight instead of clipping the explanation.
  const minCardHeight = Math.min(280, usableHeight - pad * 2);
  const cardStyle: React.CSSProperties = needsRoom
    ? { left: cardX, width: cardW, bottom: Math.max(pad, vp.h - usableHeight + pad), maxHeight: usableHeight - pad * 2 }
    : lower
    ? { left: cardX, width: cardW, bottom: Math.min(vp.h - pad - minCardHeight, Math.max(vp.h - usableHeight + pad, vp.h - targetTop + 10)), maxHeight: Math.min(usableHeight - pad * 2, Math.max(minCardHeight, aboveSpace - 10)) }
    : { left: cardX, width: cardW, top: Math.min(usableHeight - pad - minCardHeight, Math.max(pad, targetBottom + 10)), maxHeight: Math.min(usableHeight - pad * 2, Math.max(minCardHeight, belowSpace - 10)) };
  const words = t(st.text).split(" ");
  // Leave every area icon unobscured; the spotlight alone identifies the current station.
  const holes = [navRect, rect && (!navRect || rect.bottom < navRect.top) ? rect : null];
  const dimPath = `M0 0H${vp.w}V${vp.h}H0Z` + holes.map((hole) => {
    if (!hole) return "";
    const left = Math.max(0, hole.left);
    const top = Math.max(0, hole.top);
    const right = Math.min(vp.w, hole.right);
    const bottom = Math.min(vp.h, hole.bottom);
    return `M${left} ${top}H${right}V${bottom}H${left}Z`;
  }).join("");
  return createPortal(<>
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={t("Tour con Sofía")}
      onTouchStart={(e) => { x0.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => { const x = e.changedTouches[0]?.clientX; if (x0.current != null && x != null && Math.abs(x - x0.current) > 50) go(x < x0.current ? 1 : -1); x0.current = null; }}>
      <BackToClose closeRef={closeRef} />
      <div className="absolute inset-0" onClick={() => close()}>
        <svg className="sofia-dimmer size-full" viewBox={`0 0 ${vp.w} ${vp.h}`} preserveAspectRatio="none" aria-hidden>
          <path d={dimPath} fillRule="evenodd" />
        </svg>
      </div>
      {rect && <div className="sofia-spot pointer-events-none absolute rounded-2xl transition-all duration-500" style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }} />}
      {showOrb && <div className="sofia-orb pointer-events-none absolute" style={{ left: orbX, top: orbY, width: ORB, height: ORB }} aria-hidden>
        <span className="sofia-halo absolute inset-[-16px] rounded-full" />
        <span className="sofia-beacon" />
        <span className="sofia-beacon" />
        <span className="sofia-orbit absolute inset-[-12px]"><i /><i /><i /></span>
        <span key={`b${i}`} className="sofia-burst absolute inset-0">{[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <i key={n} style={{ "--a": `${n * 45}deg` } as React.CSSProperties} />)}</span>
        <span key={`s${i}`} className={`sofia-fab sofia-core sofia-body grid size-full place-items-center rounded-full text-sofia-foreground ${flying ? "sofia-spin" : ""}`}><Headset size={28} /></span>
        <span className={`sofia-name rounded-full px-2 py-0.5 text-[10px] font-bold text-sofia-foreground ${nameFlip ? "sofia-name-flip" : ""}`}>Sofía</span>
      </div>}
      {!flying && <div key={i} className="sofia-bubble absolute flex flex-col overflow-hidden rounded-3xl border border-sofia-text/30 bg-card p-3 shadow-xl" style={cardStyle}>
        <div className="flex shrink-0 items-center gap-2">
          <p className="min-w-0 flex-1 text-xs"><span className="font-semibold text-sofia-text">Sofía</span> <span className="text-muted-foreground">· {t(st.area)}</span></p>
          <Button ref={closeRef} type="button" variant="ghost" size="icon" onClick={() => close()} aria-label={t("Cerrar tour")} className="size-11 shrink-0 text-muted-foreground"><X size={18} /></Button>
        </div>
        <div ref={bodyRef} className="min-h-0 overflow-y-auto">
          <p className="mt-1 text-[15px] font-medium leading-6" aria-live="polite">{words.map((w, n) => <span key={n} className="sofia-word" style={{ animationDelay: `${n * 45}ms` }}>{w} </span>)}</p>
          {st.note && <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-4 text-muted-foreground"><ShieldCheck size={12} className="mt-0.5 shrink-0 text-sofia-text" />{t(st.note)}</p>}
          {st.login && <Button type="button" variant="link" className="mt-0.5 min-h-9 h-auto whitespace-normal px-0 py-1 text-left font-semibold text-sofia-text" onClick={() => { close(true); setLoginOpen(true); }}>{t(st.login)} ↗</Button>}
          {st.article && <Button asChild variant="link" className="mt-0.5 min-h-9 h-auto whitespace-normal px-0 py-1 text-left text-sofia-text"><Link to={lang === "en" ? st.article.en : st.article.es} onClick={(event) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      if (measurable) { const properties = { action: "article", guide: guideName, source: journeySource(window.location.pathname), step: i + 1, entry: "manual" }; window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); }
      onArticleOpen?.(i);
    } }}>{t(st.article.label)}</Link></Button>}
        </div>
        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-end gap-x-2">
          <div className="flex w-full gap-1" role="group" aria-label={`${i + 1}/${stations.length}`}>{stations.map((s, n) => <Button key={s.area} type="button" variant="ghost" aria-label={`${lang === "en" ? "Step" : "Paso"} ${n + 1}: ${t(s.area)}`} aria-current={n === i ? "step" : undefined} title={t(s.area)} onClick={() => selectStep(n)} className="h-11 min-w-11 flex-1 px-1"><span aria-hidden className={`h-1.5 w-full rounded-full transition-colors duration-300 ${n === i ? "bg-sofia-text" : "bg-muted-foreground/30"}`} /></Button>)}</div>
          {i > 0 && <Button size="sm" variant="ghost" className="min-h-11 min-w-11" onClick={() => go(-1)} aria-label={t("Atrás")}><ArrowLeft size={16} /></Button>}
          <Button size="sm" className="min-h-11 whitespace-normal font-bold" onClick={last ? () => { close(true); onFinish?.(); } : () => go(1)}>
            {last ? <><Compass size={16} />{finishLabel ?? t("Seguir explorando")}</> : <>{t("Siguiente")}<ArrowRight size={16} /></>}
          </Button>
        </div>
      </div>}
    </div>
  </>, document.body);
}

/** Visitor-only welcome card on Bóvedas: Sofía offers the guided tour. */
export function VisitorTourBanner() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const [dismissed, dismiss] = useTourBannerDismissed();
  if (dismissed) return null;
  return <section id="sofia-tour-banner" className="relative mb-5 rounded-3xl border border-sofia-text/30 bg-sofia-surface p-4" aria-label={t("Sofía, tu asistente")}>
    <Button variant="ghost" size="icon" className="absolute right-1 top-1 size-11 text-sofia-text" aria-label={t("Cerrar bienvenida de Sofía")} onClick={dismiss}><X size={18} /></Button>
    <div className="flex items-start gap-3 pr-7">
      <span className="sofia-fab grid size-11 shrink-0 place-items-center rounded-full text-sofia-foreground ring-1 ring-sofia-glow/50" aria-hidden><Headset size={20} /></span>
      <div className="min-w-0"><p className="font-display font-bold">{t("¡Hola! Soy Sofía")}</p><p className="mt-0.5 text-sm text-muted-foreground">{t("Soy tu asistente con inteligencia artificial en Bóveda Market. Mi trabajo es asistirte y resolver cualquier imprevisto: si una transacción se interrumpe o tienes preguntas de seguridad, estoy aquí para que operes con total tranquilidad. Puedes recorrer la app sin cuenta.")}</p></div>
    </div>
    <div className="mt-3 grid grid-cols-1 gap-2 min-[400px]:grid-cols-[minmax(0,1fr)_auto]"><Button className="sofia-fab min-w-0 font-bold text-sofia-foreground" onClick={() => setOpen(true)}><Compass size={16} />{t("Hacer el tour con Sofía")}</Button><Button variant="outline" onClick={() => setLogin(true)}>{t("Crear cuenta")}</Button></div>
    <SofiaTour open={open} onClose={() => setOpen(false)} />
    <LoginSheet open={login} onOpenChange={setLogin} />
  </section>;
}
