import { useEffect, useState } from "react";
import { isReturning } from "@/lib/preferences";
import { Link } from "@tanstack/react-router";
import { Headset, PiggyBank, Coins, Wallet, Bell, ShieldCheck, ArrowRight } from "lucide-react";
import { HomeFooter } from "@/components/home-footer";
import { useT, useI18n } from "@/lib/i18n";
import heroImg from "@/assets/savings-hero-woman.jpg";
import jarImg from "@/assets/savings-coins-jar.jpg";
import careImg from "@/assets/savings-sofia-care.jpg";

const CARDS = [
  { icon: PiggyBank, title: "Empieza con $20", body: "Abre tu bóveda inteligente con cbBTC desde $20 en dólares digitales. Sin cuotas mensuales." },
  { icon: Coins, title: "Ahorra a tu ritmo desde $0.50", body: "Después agrega lo que te sobre de la semana, desde 50 centavos por depósito." },
  { icon: Headset, title: "Sofía se encarga de tu cuenta", body: "Vigila tu bóveda las 24 horas y reinvierte los intereses que genera el mercado." },
] as const;

const FAQ = [
  { q: "¿Es como una cuenta de ahorros?", a: "Puedes aportar poco a poco, pero no es una cuenta bancaria ni está asegurada. Tu bóveda trabaja con cbBTC y dólares digitales: su valor puede subir o bajar y los intereses son variables." },
  { q: "¿Por qué $20 para empezar y luego desde $0.50?", a: "El primer depósito activa tu bóveda y deja lista la reserva de operaciones. Después cada aporte puede ser pequeño, desde 50 centavos." },
  { q: "¿Qué hace Sofía con mi dinero?", a: "Solo mantiene tu bóveda produciendo: la recentra cuando hace falta y reinvierte tus ganancias. No puede retirar tu dinero ni enviarlo a otra parte. Cada movimiento te llega en la campanita y por Telegram." },
  { q: "¿Puedo sacar mi dinero?", a: "Puedes solicitar el cierre desde Mi Portafolio y revisar el importe antes de confirmar. Recibes dólares en tu Billetera; la ejecución depende de la liquidez y de las condiciones del mercado." },
  { q: "¿Bóveda Market pertenece a Coinbase?", a: "No. Bóveda Market es una herramienta independiente. Coinbase se menciona para identificar cbBTC, no para indicar patrocinio ni una garantía sobre tu reserva." },
] as const;

/** Independent cbBTC savings page; device history only selects the navigation offer, never authentication. */
export function SavingsHome() {
  const t = useT();
  const en = useI18n().lang === "en";
  const [returning, setReturning] = useState(false);
  useEffect(() => { setReturning(isReturning()); }, []);
  const action = (placement: "hero" | "closing") => <Link
    to={returning ? (en ? "/en/sign-in" : "/acceso") : (en ? "/en/coinbase-bitcoin" : "/bitcoin-coinbase")}
    {...(returning ? {} : { search: { firstVault: true } })}
    onClick={() => window.__lovableEvents?.track?.("project.bitcoin_savings_cta_clicked", { placement })}
    className="sofia-fab inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 text-base font-bold text-sofia-foreground md:w-auto md:px-6"
  ><Headset size={20} aria-hidden className="shrink-0" /><span className="min-w-0 text-center leading-5">{returning ? t("Abrir Bóveda Market") : t("Crea tu primera reserva cbBTC")}</span><ArrowRight size={18} aria-hidden className="shrink-0" /></Link>;
  return <div className="savings-cbbtc min-h-screen bg-background text-foreground">
    <main className="mx-auto max-w-5xl px-4">
    <section className="grid gap-6 pb-8 pt-16 md:min-h-[36rem] md:grid-cols-2 md:items-center md:gap-10">
      <div className="text-center md:text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary"><img src="/tokens/btc.svg" alt="" aria-hidden width={16} height={16} className="h-4 w-4 rounded-full" /> {t("AHORRO EN cbBTC")}</span>
        <h1 className="mt-3 font-display text-[2.1rem] font-bold leading-[1.1] sm:text-5xl">{t("Ahorra en cbBTC")} <span className="block text-sofia-text">{t("desde $20")}</span></h1>
        <p className="mt-2 text-xs text-muted-foreground">{t("cbBTC: Bitcoin de Coinbase")}</p>
        <p className="mt-3 text-base leading-6 text-muted-foreground">{t("Dale un propósito a tu ahorro con cbBTC. Empieza con $20 y luego aporta desde $0.50 cuando quieras. Sofía se encarga de tu cuenta.")}</p>
        <div className="mt-5">{action("hero")}</div>
        <p className="mt-3 text-xs text-muted-foreground">{t("Sin papeleo bancario · Retiras cuando quieras")}</p>
      </div>
      <img src={heroImg} alt={t("Mujer sonriendo con su celular junto a un frasco de monedas")} fetchPriority="high" width={1024} height={768} className="aspect-[16/10] w-full rounded-3xl object-cover md:aspect-[4/3]" />
    </section>

    <section className="py-8">
      <h2 className="font-display text-2xl font-bold">{t("Ahorrar nunca fue tan simple")}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">{CARDS.map(({ icon: Icon, title, body }) => <li key={title} className="rounded-2xl border border-border bg-card p-5 sm:p-6"><Icon size={26} aria-hidden className="text-primary" /><h3 className="mt-3 font-display text-lg font-bold">{t(title)}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(body)}</p></li>)}</ul>
    </section>

    <section className="grid items-center gap-5 py-8 md:grid-cols-2">
      <img src={jarImg} alt={t("Manos echando una moneda en un frasco de ahorro")} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full rounded-3xl object-cover" />
      <div>
        <h2 className="font-display text-2xl font-bold">{t("Cada moneda cuenta")}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("No necesitas mucho para empezar. Guarda poco a poco, sin bancos ni trámites: entras con Google y tu dinero queda en tu propia billetera.")}</p>
        <ul className="mt-4 space-y-2 text-sm font-semibold">
          <li className="flex items-center gap-2"><Wallet size={18} aria-hidden className="shrink-0 text-primary" />{t("Tu dinero en tu billetera")}</li>
          <li className="flex items-center gap-2"><ShieldCheck size={18} aria-hidden className="shrink-0 text-primary" />{t("Nunca te pedimos documentos")}</li>
        </ul>
      </div>
    </section>

    <section className="grid items-center gap-5 py-8 md:grid-cols-2">
      <div className="md:order-2"><img src={careImg} alt={t("Hombre tranquilo revisando una notificación en su celular")} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full rounded-3xl object-cover" /></div>
      <div>
        <h2 className="font-display text-2xl font-bold">{t("Sofía se encarga de tu cuenta")}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("Mientras tú vives tu vida, Sofía vigila tu bóveda día y noche y reinvierte tus ganancias. Tú solo recibes el aviso.")}</p>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold"><Bell size={18} aria-hidden className="shrink-0 text-primary" />{t("Avisos en la campanita y por Telegram")}</p>
      </div>
    </section>

    <section className="py-8">
      <h2 className="font-display text-2xl font-bold">{t("Preguntas frecuentes")}</h2>
      <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">{FAQ.map((f) => <details key={f.q} className="group p-4"><summary className="cursor-pointer font-semibold">{t(f.q)}</summary><p className="pt-2 text-sm leading-6 text-muted-foreground">{t(f.a)}</p></details>)}</div>
    </section>

    <section className="mb-10 rounded-3xl bg-primary/10 p-6 text-center">
      <h2 className="font-display text-2xl font-bold">{t("Empieza hoy con $20")}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{t("Intereses variables que se reinvierten. El valor de tu bóveda puede subir o bajar con el precio de cbBTC y los ajustes de la posición.")}</p>
      <div className="mt-4">{action("closing")}</div>
    </section>
    </main>
    <HomeFooter />
  </div>;
}
