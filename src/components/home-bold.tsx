import { Link } from "@tanstack/react-router";
import { ArrowRight, Timer, Bot, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** Illustrative 50%–120% simple annual range; never a quote or live yield. */
const LOW = 0.5, HIGH = 1.2;
const AMOUNTS = [200, 1000, 2500];
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

const HOOKS = [
  { icon: Timer, title: "Empieza desde tu celular", body: "Crea tu cuenta, añade dólares digitales y elige una bóveda." },
  { icon: Bot, title: "Intereses sin hacer trading", body: "La gestión se automatiza para que no tengas que comprar y vender a mano. Eso no elimina el riesgo de pérdidas." },
  { icon: Unlock, title: "Sin un plazo fijo", body: "Puedes solicitar el retiro de tu dinero y tus intereses. El cierre depende de la liquidez y del mercado." },
];

export function BoldEarnings() {
  const { t } = useI18n();
  return <section aria-label={t("¿Cuánto podrías generar en intereses?")} className="mx-auto max-w-xl py-8">
    <h2 className="text-center font-display text-3xl font-bold">{t("¿Cuánto podrías generar en intereses?")}</h2>
    <p className="mt-2 text-center text-sm leading-5 text-muted-foreground">{t("Ejemplo con intereses anuales de entre 50% y 120%. Los intereses reales cambian cada día según la actividad del mercado.")}</p>
    <div className="mt-5 overflow-hidden rounded-2xl border border-primary/30 bg-card">
      <div className="grid grid-cols-3 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-primary"><span>{t("Si depositas")}</span><span className="text-right">{t("Al mes")}</span><span className="text-right">{t("Al año")}</span></div>
      {AMOUNTS.map((a) => <div key={a} className="grid grid-cols-3 items-center border-t border-border px-4 py-3">
        <span className="font-display text-xl font-bold">{usd(a)}</span>
        <span className="text-right text-sm font-semibold">{usd(a * LOW / 12)}–{usd(a * HIGH / 12)}</span>
        <span className="text-right font-display text-base font-bold text-primary">{usd(a * LOW)}–{usd(a * HIGH)}</span>
      </div>)}
    </div>
    <h2 className="mt-7 text-center font-display text-xl font-bold">{t("Cómo generar intereses con dólares digitales")}</h2>
    <p className="mt-2 text-center text-sm leading-5 text-muted-foreground">{t("Tu depósito aporta liquidez para los intercambios de un mercado público. Esa actividad puede generar intereses variables: no es un salario ni una cuenta bancaria asegurada. Bóveda Market conecta y automatiza; tus fondos permanecen en tu propia billetera.")}</p>
    <ul className="mt-6 grid gap-3">{HOOKS.map(({ icon: Icon, title, body }) => <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-card p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Icon size={18} aria-hidden="true" /></span><div className="min-w-0"><p className="font-display font-semibold">{t(title)}</p><p className="mt-1 text-sm leading-5 text-muted-foreground">{t(body)}</p></div></li>)}</ul>
    <Button asChild className="welcome-sofia mt-6 h-13 w-full text-base font-bold"><Link to="/app">{t("Explorar bóvedas con intereses")}<ArrowRight size={18} /></Link></Button>
    <p className="mt-2 text-center text-[11px] leading-4 text-muted-foreground">{t("Ejemplo ilustrativo, no es una promesa de ganancias. Los intereses son variables y puedes perder capital.")}</p>
  </section>;
}
