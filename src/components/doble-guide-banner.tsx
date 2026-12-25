import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { DuelLines, useRoundClock } from "@/components/doble-duel-visuals";
import dobleLogo from "@/assets/doble-o-nada-logo.png";

const live = <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-bolt-ink opacity-75 motion-reduce:animate-none" /><span className="relative inline-flex size-2 rounded-full bg-bolt-ink" /></span>;

/** Doble o Nada opening banner for the prediction-markets guide: the same arcade duel identity as the Mi Billetera slides, so it reads as a fun ad instead of a technical note. */
export function DobleGuideBanner() {
  const t = useT();
  const { lang } = useI18n();
  const clock = useRoundClock();
  return <section className="relative isolate mt-4 overflow-hidden rounded-2xl border-2 border-bolt-neon/70 bg-[image:var(--gradient-duel-surface)] p-4 text-hot-foreground shadow-duel sm:p-5">
    <DuelLines />
    <span aria-hidden className="cta-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 bg-gradient-to-r from-transparent via-hot-foreground/20 to-transparent" />

    <span className="relative flex flex-wrap items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-bolt-neon px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-bolt-ink">{live}{t("En vivo")}</span>
      <span className="rounded-full border border-hot-muted/50 bg-hot-surface/80 px-2.5 py-1 font-display text-xs font-black tabular-nums">⏱️ {clock}</span>
    </span>

    <span className="relative mt-3 flex items-end justify-between gap-3">
      <img src={dobleLogo} alt={t("Doble o Nada")} width={900} height={286} className="h-9 w-auto max-w-[62%] -rotate-2 drop-shadow-[0_0_12px_var(--bolt-neon)] sm:h-11" />
      <span aria-hidden className="font-display text-4xl font-black leading-none text-bolt drop-shadow-[0_0_18px_var(--bolt)] sm:text-5xl">2X</span>
    </span>

    <p className="relative mt-2 font-display text-lg font-black leading-tight sm:text-xl">{t("$10 pueden ser $20 antes del café")} ☕</p>

    <span className="relative mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <span className="rounded-xl border-2 border-bolt-neon bg-bolt-neon/15 px-2 py-1 text-center font-display text-sm font-black text-bolt-neon">▲ {t("SUBE")}<span className="block text-[9px] font-bold">{t("Hasta +90%")}</span></span>
      <span className="font-display text-sm font-black text-bolt drop-shadow-[0_0_8px_var(--bolt)]">VS</span>
      <span className="rounded-xl border-2 border-destructive bg-destructive/15 px-2 py-1 text-center font-display text-sm font-black text-destructive">▼ {t("BAJA")}<span className="block text-[9px] font-bold">{t("Hasta +90%")}</span></span>
    </span>

    <h2 className="relative mt-4 font-display text-sm font-black uppercase tracking-wide text-bolt-neon">{t("¿Quién decide el resultado?")}</h2>
    <p className="relative mt-1 text-sm leading-6 text-hot-foreground/90">{t("Doble o Nada muestra rondas de Polymarket: sus reglas y el precio de referencia determinan el ganador, no los porcentajes de Sube o Baja.")}</p>

    <div className="relative mt-3 flex flex-wrap items-center gap-2">
      <Link to="/mercados" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-bolt-neon px-4 font-display text-sm font-black uppercase text-bolt-ink shadow-[0_0_20px_-4px_var(--bolt-neon)]">{t("Ver rondas en vivo")}<ArrowRight size={15} aria-hidden /></Link>
      <Link to={lang === "en" ? "/en/blog/double-or-nothing-who-decides-result" : "/blog/doble-o-nada-quien-decide-resultado"} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-hot-foreground underline underline-offset-4">{t("Cómo se decide el resultado")}</Link>
    </div>

    <p className="relative mt-2 text-xs text-hot-muted">{t("Mira sin registrarte · Rondas de 5 min, 15 min y 4 h")}</p>
  </section>;
}