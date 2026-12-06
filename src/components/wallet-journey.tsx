import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Compass, Headset, X } from "lucide-react";
import { useTourBannerDismissed } from "@/lib/preferences";
import { Button } from "@/components/ui/button";
import { SofiaTour, type Station } from "@/components/app-tour";
import { useI18n, useT } from "@/lib/i18n";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";

export const WALLET_STATIONS: Station[] = [
  { target: "[data-journey='reserve']", tone: "btc", area: "Tu reserva de Bitcoin", text: "Puedes comenzar desde $20 hasta $5,000, el límite del sistema. Si todavía no tienes cuenta, crearás tu billetera con Google en siguiente paso; después te guiaré con el proceso de añadir tus primeros dolares digitales y revisaremos el depósito." },
  { target: "[data-journey='access']", tone: "met", area: "Tu billetera", text: "Si ya tienes experiencia en DeFi, puedes comenzar con Google. El sistema creará una billetera nueva de autocustodia con tecnología de Privy. Bóveda Market no custodia tus llaves ni tus fondos." },
  { target: "[data-journey='reserve']", tone: "btc", area: "Consejo de manejo de riesgo", text: "Regla de oro: deposita solo lo que estés dispuesto a arriesgar, nunca dinero que necesites para tus gastos esenciales o deudas. Comienza con poco ($20) para familiarizarte con las fluctuaciones y la pérdida impermanente antes de sumar más capital.", article: { es: "/blog/seguridad-defi-perdida-impermanente-llaves", en: "/en/blog/defi-safety-impermanent-loss-wallet-keys", label: "Seguridad y recuperación" } },
  { target: "[data-journey='vaults']", tone: "btc", area: "Explorar bóvedas", text: "Oprime Continuar para comenzar tu primera reserva estratégica personal de Bitcoin. Seguiré contigo paso a paso." },
];
/** Visitor-first introduction; Google remains a secondary, real sign-in action. */
export function WalletJourneyWelcome({ visitor = true }: { visitor?: boolean }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const explore = () => { saveWalletJourney("catalog"); void navigate({ to: "/app" }); };
  return <section data-journey="reserve" className="rounded-3xl border border-sofia-text/15 bg-sofia-surface/60 p-5 shadow-[0_12px_36px_-16px_color-mix(in_oklab,var(--sofia-glow)_28%,transparent)]">
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia-text ring-1 ring-sofia-glow/30"><Headset size={22} /></span><div><p className="text-xs font-semibold text-sofia-text">{t("¡Hola! Soy Sofía")}</p><p className="text-xs text-muted-foreground">{t("Te acompaño a crear tu primera bóveda inteligente.")}</p></div></div>
      <Button asChild variant="ghost" className="h-auto min-h-9 shrink-0 items-center gap-1 rounded-full border border-border/60 bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-sofia-text/40 hover:text-sofia-text">
        <Link to={lang === "en" ? "/en/blog/defi-safety-impermanent-loss-wallet-keys" : "/blog/seguridad-defi-perdida-impermanente-llaves"} className="flex items-center gap-1.5 whitespace-nowrap">
          <img src="/brands/solana.svg" alt="" width={14} height={14} loading="lazy" className="h-3.5 w-3.5 rounded-full" />
          <span>{t("Red Solana")}</span>
          <span aria-hidden className="text-border">·</span>
          <span className="flex items-center gap-0.5">{t("Ver más")}<ArrowUpRight aria-hidden="true" className="!size-3" /></span>
        </Link>
      </Button>
    </div>
    <h2 className="mt-4 flex items-center gap-2.5 font-display text-2xl font-bold leading-tight tracking-tight"><img src="/tokens/btc.svg" alt="" width={26} height={26} className="shrink-0 rounded-full ring-1 ring-sofia-glow/25" />{t("Tu reserva personal de Bitcoin desde $20")}</h2>
    <p className="mt-2 text-sm leading-5 text-muted-foreground">{t("Tú controlas tu posición. Conoce los intereses variables y cómo el Piloto Automático puede ayudarte.")}</p>
    <Button size="lg" {...(visitor ? { "data-journey": "access" } : {})} className="sofia-fab mt-5 min-h-12 w-full whitespace-normal rounded-2xl text-sofia-foreground ring-1 ring-sofia-glow/40" onClick={() => setOpen(true)}><Headset size={18} className="shrink-0" />{t("Crear billetera y empezar mi reserva")}<ArrowRight size={16} className="shrink-0" /></Button>
    {!visitor && <p data-journey="access" className="mt-3 text-center text-xs text-muted-foreground">{t("Tu billetera está activa. Explora antes de depositar.")}</p>}
    <SofiaTour open={open} onClose={() => setOpen(false)} stations={WALLET_STATIONS} onFinish={explore} finishLabel={t("Continuar")} />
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
  const [dismissed, dismiss] = useTourBannerDismissed();
  if (dismissed) return null;
  return <section id="sofia-tour-banner" className="relative mb-5 rounded-3xl border border-sofia-text/30 bg-sofia-surface p-4" aria-label={t("Sofía, tu asistente")}>
    <Button variant="ghost" size="icon" className="absolute right-1 top-1 size-11 text-sofia-text" aria-label={t("Cerrar bienvenida de Sofía")} onClick={dismiss}><X size={18} /></Button>
    <div className="flex items-start gap-3 pr-7">
      <span className="sofia-fab grid size-11 shrink-0 place-items-center rounded-full text-sofia-foreground ring-1 ring-sofia-glow/50" aria-hidden><Headset size={20} /></span>
      <div className="min-w-0"><p className="font-display font-bold">{t("¡Hola! Soy Sofía")}</p><p className="mt-0.5 text-sm text-muted-foreground">{t("Soy tu asistente con inteligencia artificial en Bóveda Market. Mi trabajo es asistirte y resolver cualquier imprevisto: si una transacción se interrumpe o tienes preguntas de seguridad, estoy aquí para que operes con total tranquilidad. Puedes recorrer la app sin cuenta.")}</p></div>
    </div>
    <Button className="sofia-fab mt-3 w-full font-bold text-sofia-foreground" onClick={() => setOpen(true)}><Compass size={16} />{t("Hacer el tour con Sofía")}</Button>
    <SofiaTour open={open} onClose={() => setOpen(false)} />
  </section>;
}
