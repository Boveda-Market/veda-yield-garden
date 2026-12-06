import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Compass, Headset, X } from "lucide-react";
import { useTourBannerDismissed } from "@/lib/preferences";
import { Button } from "@/components/ui/button";
import { SofiaTour, type Station } from "@/components/app-tour";
import { LoginSheet } from "@/components/login-nudge";
import { useT } from "@/lib/i18n";
import { clearWalletJourney, readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";
import { journeySource, measurementAllowed, rememberGuidance } from "@/lib/journey-attribution";
import { saveReserveTourReturn, takeReserveTourReturn } from "@/lib/reserve-tour-return";

export const WALLET_STATIONS: Station[] = [
  { target: "[data-journey='reserve']", tone: "btc", area: "Tu reserva de Bitcoin", text: "Puedes comenzar desde $20 hasta $5,000, el límite del sistema. Te guiaré paso a paso para activar tu billetera, añadir tus primeros dólares digitales y revisar el depósito juntos." },
  { target: "[data-journey='reserve']", tone: "btc", area: "Consejo de manejo de riesgo", text: "Regla de oro: deposita solo lo que estés dispuesto a arriesgar, nunca dinero que necesites para tus gastos esenciales o deudas. Comienza con poco ($20) para familiarizarte con las fluctuaciones y la pérdida impermanente antes de sumar más capital.", article: { es: "/blog/seguridad-defi-perdida-impermanente-llaves", en: "/en/blog/defi-safety-impermanent-loss-wallet-keys", label: "Seguridad y recuperación" } },
  { target: "[data-journey='reserve']", tone: "btc", area: "Tu cuenta inteligente", text: "Para comenzar, el primer paso es crear tu cuenta inteligente con Google o email. Al completar el registro tendrás una billetera digital vinculada a tu cuenta. Sofía te estará esperando para continuar con tu primera reserva de Bitcoin." },
];
/** Visitor-first introduction; Google remains a secondary, real sign-in action. */
export function WalletJourneyWelcome({ visitor = true }: { visitor?: boolean }) {
  const t = useT();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const [initialStep, setInitialStep] = useState(0);
  useEffect(() => {
    const step = takeReserveTourReturn(window.location.pathname);
    if (step !== null) { setInitialStep(step); setOpen(true); }
  }, []);
  const explore = () => { saveWalletJourney("catalog"); void navigate({ to: "/app" }); };
  const beginAccess = () => {
    const source = journeySource(window.location.pathname);
    rememberGuidance(source, true, true);
    const properties = { action: "access", guide: "reserve", source, step: 3, entry: "manual" };
    if (measurementAllowed()) { window.__lovableEvents?.track?.("project.sofia_tour_action", properties); window.gtag?.("event", "sofia_tour_action", properties); }
    setOpen(false); setInitialStep(0); setLogin(true);
  };
  const accessChanged = (next: boolean) => {
    setLogin(next);
    if (!next && window.location.pathname !== "/wallet") void navigate({ to: "/wallet" });
  };
  // Closing the reserve tour always lands back in Mi Billetera, wherever the person opened it from.
  const closeTour = () => {
    setOpen(false);
    setInitialStep(0);
    if (window.location.pathname !== "/wallet") void navigate({ to: "/wallet" });
  };
  return <section data-journey="reserve" className="border-y border-sofia-text/20 bg-sofia-surface/50 py-4">
    <div className="flex items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia-text"><Headset size={22} /></span><div><p className="text-xs font-semibold text-sofia-text">{t("¡Hola! Soy Sofía")}</p><p className="text-xs text-muted-foreground">{t("Te acompaño en todos los pasos para crear tu primera bóveda inteligente.")}</p></div></div>
    <h2 className="mt-3 flex items-start gap-2 font-display text-2xl font-bold leading-tight"><img src="/tokens/btc.svg" alt="" width={26} height={26} className="mt-0.5 shrink-0" />{t("Tu primera reserva personal de Bitcoin desde $20")}</h2>
    <p className="mt-2 text-sm leading-5 text-muted-foreground">{t("Tú controlas tu posición. Conoce los intereses variables y cómo el Piloto Automático puede ayudarte.")}</p>
    <Button size="lg" {...(visitor ? { "data-journey": "access" } : {})} className="sofia-fab mt-4 min-h-12 w-full whitespace-normal text-sofia-foreground" onClick={visitor ? () => setOpen(true) : explore}><Headset size={18} className="shrink-0" />{t(visitor ? "Empezar mi reserva" : "Activar mi reserva")}<ArrowRight size={16} className="shrink-0" /></Button>
    {!visitor && <p data-journey="access" className="mt-2 text-center text-xs text-muted-foreground">{t("Tu billetera está activa. Abre tu primera bóveda o explora antes de depositar.")}</p>}
    <SofiaTour guideName="reserve" open={open} onClose={closeTour} stations={WALLET_STATIONS} onFinish={visitor ? beginAccess : explore} finishLabel={t("Continuar")} initialStep={initialStep} onArticleOpen={(step) => saveReserveTourReturn(window.location.pathname, step)} />
    <LoginSheet open={login} onOpenChange={accessChanged} preferGoogle title={t("Crea tu cuenta inteligente")} body={t("Continúa con Google para crear tu cuenta y tu billetera digital. Sofía te estará esperando en Billetera para activar tu primera reserva de Bitcoin.")} />
  </section>;
}

/** Free exploration never changes deposits; only an explicit reserve-guide handoff opens Bitcoin. */
export function VaultCatalogWelcome({ onOpenBitcoin }: { onOpenBitcoin: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const handoffOpened = useRef(false);
  useEffect(() => {
    if (handoffOpened.current) return;
    handoffOpened.current = true;
    if (readWalletJourney() === "catalog") onOpenBitcoin();
  }, [onOpenBitcoin]);
  const navigate = useNavigate();
  // Dismissing the tour during the guided handoff returns to Mi Billetera instead of leaving the person in Bóvedas.
  const closeTour = () => {
    setOpen(false);
    if (readWalletJourney() === "catalog") { clearWalletJourney(); void navigate({ to: "/wallet" }); }
  };
  const [dismissed, dismiss] = useTourBannerDismissed();
  if (dismissed) return null;
  return <section id="sofia-tour-banner" className="relative mb-5 rounded-3xl border border-sofia-text/30 bg-sofia-surface p-4" aria-label={t("Sofía, tu asistente")}>
    <Button variant="ghost" size="icon" className="absolute right-1 top-1 size-11 text-sofia-text" aria-label={t("Cerrar bienvenida de Sofía")} onClick={dismiss}><X size={18} /></Button>
    <div className="flex items-start gap-3 pr-7">
      <span className="sofia-fab grid size-11 shrink-0 place-items-center rounded-full text-sofia-foreground ring-1 ring-sofia-glow/50" aria-hidden><Headset size={20} /></span>
      <div className="min-w-0"><p className="font-display font-bold">{t("¡Hola! Soy Sofía")}</p><p className="mt-0.5 text-sm text-muted-foreground">{t("Soy tu asistente con inteligencia artificial en Bóveda Market. Mi trabajo es asistirte y resolver cualquier imprevisto: si una transacción se interrumpe o tienes preguntas de seguridad, estoy aquí para que operes con total tranquilidad. Puedes recorrer la app sin cuenta.")}</p></div>
    </div>
    <Button className="sofia-fab mt-3 w-full font-bold text-sofia-foreground" onClick={() => setOpen(true)}><Compass size={16} />{t("Hacer el tour con Sofía")}</Button>
    <SofiaTour open={open} onClose={closeTour} />
  </section>;
}
