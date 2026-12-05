import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Headset, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/google-button";
import { SofiaTour, type Station } from "@/components/app-tour";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useT } from "@/lib/i18n";
import { readWalletJourney, saveWalletJourney } from "@/lib/wallet-journey";

const WALLET_STATIONS: Station[] = [
  { target: "[data-journey='reserve']", tone: "btc", area: "Tu reserva de Bitcoin", text: "Puedes comenzar tu reserva personal de Bitcoin desde $20. Tu billetera controla la posición; Bóveda Market no custodia tus fondos. Te acompaño a conocer las bóvedas inteligentes." },
  { target: "[data-journey='access']", tone: "met", area: "Tu billetera", text: "Entras con Google, sin guardar frases secretas en papel. Los dólares digitales buscan mantener un valor de $1; no son un depósito bancario asegurado. Solo tú autorizas tu primer depósito." },
  { target: "[data-journey='markets']", tone: "trump", area: "Doble o Nada y Mi Portafolio", text: "Doble o Nada es para pronosticar precios y puedes perder lo apostado. Mi Portafolio muestra tus posiciones e intereses. Para crear tu reserva, vamos a Bóvedas." },
  { target: "[data-journey='vaults']", tone: "btc", area: "Explorar bóvedas", text: "Los intercambios en pools públicos generan intereses variables. El Piloto Automático ayuda a gestionar tu posición cuando lo autorizas. Exploremos Bitcoin: seguiré contigo paso a paso. El valor puede bajar." },
];
const BITCOIN_STATIONS: Station[] = [
  { target: "[data-journey='bitcoin']", tone: "btc", area: "Bóveda Bitcoin", text: "Aquí está la Bóveda Bitcoin. Comenzaremos con $20 en dólares digitales: una parte se combina con Bitcoin de Coinbase (cbBTC). No es guardar bitcoin nativo; su valor puede cambiar. Abre la tarjeta y seguimos." },
];

/** Visitor-first introduction; Google remains a secondary, real sign-in action. */
export function WalletJourneyWelcome({ visitor = true }: { visitor?: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const explore = () => { saveWalletJourney("catalog"); void navigate({ to: "/app" }); };
  return <section data-journey="reserve" className="border-y border-sofia-text/20 bg-sofia-surface/50 py-4">
    <div className="flex items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sofia-disc text-sofia-text"><Headset size={22} /></span><div><p className="text-xs font-semibold text-sofia-text">{t("¡Hola! Soy Sofía")}</p><p className="text-xs text-muted-foreground">{t("Te acompaño a tu primera bóveda inteligente.")}</p></div></div>
    <h2 className="mt-3 flex items-start gap-2 font-display text-2xl font-bold leading-tight"><img src="/tokens/btc.svg" alt="" width={26} height={26} className="mt-0.5 shrink-0" />{t("Tu reserva personal de Bitcoin desde $20")}</h2>
    <p className="mt-2 text-sm leading-5 text-muted-foreground">{t("Tú controlas tu posición. Conoce los intereses variables y cómo el Piloto Automático puede ayudarte.")}</p>
    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium"><ShieldCheck size={14} className="text-sofia-text" />{t("Sin custodia de Bóveda Market · Tú decides")}</p>
    <Button size="lg" className="sofia-fab mt-4 min-h-12 w-full whitespace-normal text-sofia-foreground" onClick={() => setOpen(true)}><Headset size={18} className="shrink-0" />{t("Hacer el tour guiado con Sofía")}<ArrowRight size={16} className="shrink-0" /></Button>
    {visitor && <div data-journey="access"><GoogleButton disabled={!session.ready} className="mt-2 min-h-11 w-full bg-background text-sm shadow-none" onClick={() => session.login("google")}>{t("Crear tu wallet con Google")}</GoogleButton></div>}
    {!visitor && <p data-journey="access" className="mt-2 text-center text-xs text-muted-foreground">{t("Tu billetera está activa. Explora antes de depositar.")}</p>}
    <SofiaTour open={open} onClose={() => setOpen(false)} stations={WALLET_STATIONS} onFinish={explore} finishLabel={t("Explorar Bóvedas ahora")} />
  </section>;
}

/** Handoff is optional and display-only. The next action opens a real product card, not a transaction. */
export function BitcoinJourneyWelcome({ onOpenBitcoin }: { onOpenBitcoin: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (readWalletJourney() === "catalog") setOpen(true); }, []);
  return <div className="mb-3 flex items-center justify-between gap-2 border-b border-sofia-text/20 pb-3">
    <p className="flex min-w-0 items-center gap-2 text-sm font-medium"><Headset size={20} className="shrink-0 text-sofia-text" />{t("¿Creamos tu primera Bóveda Bitcoin?")}</p>
    <Button variant="outline" className="min-h-11 shrink-0 border-sofia-text/30 text-sofia-text" onClick={() => { saveWalletJourney("catalog"); setOpen(true); }}>{t("Continuar con Sofía")}</Button>
    <SofiaTour open={open} onClose={() => setOpen(false)} stations={BITCOIN_STATIONS} finishLabel={t("Ver Bóveda Bitcoin")} onFinish={onOpenBitcoin} />
  </div>;
}