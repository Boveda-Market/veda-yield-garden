import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { DuelLines } from "@/components/doble-duel-visuals";
import { useLiveRounds } from "@/lib/predict-rounds-query";
import { useLivePrices } from "@/hooks/use-live-price";
import { usePriceToBeatInfo } from "@/hooks/use-price-to-beat";
import { requestSessionEngine, useHostedSession } from "@/lib/session-host";
import { HostedSession } from "@/components/session-host";
import { LoginSheet } from "@/components/login-nudge";
import { peekPendingPlay, savePendingPlay } from "@/lib/resume-deposit";
import type { PredictSide } from "@/lib/predict";
import dobleLogo from "@/assets/doble-o-nada-logo.png";

const live = <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-bolt-ink opacity-75 motion-reduce:animate-none" /><span className="relative inline-flex size-2 rounded-full bg-bolt-ink" /></span>;

const dollars = (n: number | undefined) => n && Number.isFinite(n) ? `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : "—";
const validPrice = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1;

/** Live BTC 5m preview. Picking a side saves only an intent: the normal ticket still quotes, reviews and signs. */
export function DobleGuideBanner() {
  const t = useT();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const session = useHostedSession();
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(0);
  const [askLogin, setAskLogin] = useState(false);
  const [picked, setPicked] = useState(false);
  const navigated = useRef(false);
  const query = useLiveRounds(!paused);
  const prices = useLivePrices();
  const [displayPrice, setDisplayPrice] = useState<number>();
  useEffect(() => { if (!paused) setDisplayPrice(prices.BTC); }, [prices.BTC, paused]);
  useEffect(() => {
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const p = peekPendingPlay();
    if (p?.market === "BTC" && p.window === "5m") { setPicked(true); requestSessionEngine(); }
  }, []);
  useEffect(() => {
    if (paused) return;
    const tick = () => setNow(Date.now());
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [paused]);
  const fresh = !paused && !query.isError && query.dataUpdatedAt > 0 && now - query.dataUpdatedAt < 15_000;
  const round = query.data?.find((r) => r.asset === "BTC" && r.window === "5m" && r.openTime * 1000 <= now && r.closeTime * 1000 > now);
  const ptb = usePriceToBeatInfo(!paused && round ? "BTC" : null, !paused && round ? "5m" : null, !paused ? round?.openTime ?? null : null);
  const active = fresh && !!round;
  const seconds = active ? Math.max(0, Math.ceil(round.closeTime - now / 1000)) : null;
  const clock = seconds === null ? "—:—" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  useEffect(() => {
    if (!picked || !session?.authenticated || !session.walletAddress || navigated.current) return;
    navigated.current = true;
    void navigate({ to: "/mercados" });
  }, [picked, session?.authenticated, session?.walletAddress, navigate]);
  const choose = (side: PredictSide) => {
    if (!active || !round || Date.now() >= round.closeTime * 1000 || Date.now() - query.dataUpdatedAt >= 15_000) return;
    const price = side === "up" ? round.upPrice : round.downPrice;
    if (!validPrice(price)) return;
    savePendingPlay({ market: "BTC", window: "5m", side, amount: "10", roundId: round.marketId });
    setPicked(true);
    if (!session?.authenticated || !session.walletAddress) { requestSessionEngine(); setAskLogin(true); }
  };
  return <section aria-label={t("Ronda BTC 5 min")} className="relative isolate mt-4 overflow-hidden rounded-2xl border-2 border-bolt-neon/70 bg-[image:var(--gradient-duel-surface)] p-4 text-hot-foreground shadow-duel sm:p-5">
    <DuelLines />
    <span aria-hidden className="cta-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 bg-gradient-to-r from-transparent via-hot-foreground/20 to-transparent" />

    <span className="relative flex flex-wrap items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-bolt-neon px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-bolt-ink">{active && live}{t(paused ? "En pausa" : active ? "En vivo" : "Esperando ronda")} · BTC · 5 min</span>
      <span role="timer" aria-label={t("Tiempo restante")} className="rounded-full border border-hot-muted/50 bg-hot-surface/80 px-2.5 py-1 font-display text-xs font-black tabular-nums">⏱️ {clock}</span>
    </span>

    <span className="relative mt-3 flex items-end justify-between gap-3">
      <img src={dobleLogo} alt={t("Doble o Nada")} width={900} height={286} className="h-9 w-auto max-w-[62%] -rotate-2 drop-shadow-[0_0_12px_var(--bolt-neon)] sm:h-11" />
      <span aria-hidden className="font-display text-4xl font-black leading-none text-bolt drop-shadow-[0_0_18px_var(--bolt)] sm:text-5xl">2X</span>
    </span>

    <p className="relative mt-2 font-display text-lg font-black leading-tight sm:text-xl">{t("¿Bitcoin sube o baja? Elige tu bando.")}</p>
    <div className="relative mt-3 grid grid-cols-2 gap-2 rounded-xl border border-hot-muted/30 bg-hot-surface/80 p-2.5 text-xs">
      <div>{t("Precio a batir")}<strong className="block font-display text-lg tabular-nums text-bolt">{dollars(active ? ptb?.price : undefined)}</strong></div>
      <div>{t("Precio actual")}<strong className="block font-display text-lg tabular-nums">{dollars(active ? displayPrice : undefined)}</strong></div>
    </div>

    <span className="relative mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <button type="button" aria-label={t("Elegir Sube")} disabled={!active || !validPrice(round?.upPrice)} onClick={() => choose("up")} className="min-h-16 rounded-xl border-2 border-bolt-neon bg-bolt-neon/15 px-2 py-1 text-center font-display text-sm font-black text-bolt-neon disabled:opacity-50">▲ {t("SUBE")} {active && validPrice(round?.upPrice) ? `${Math.round(round.upPrice * 100)}%` : "—"}<span className="block text-[10px] font-bold">{t("$10 → {p} si aciertas", { p: dollars(active && validPrice(round?.upPrice) ? 10 / round.upPrice : undefined) })}</span></button>
      <span className="font-display text-sm font-black text-bolt drop-shadow-[0_0_8px_var(--bolt)]">VS</span>
      <button type="button" aria-label={t("Elegir Baja")} disabled={!active || !validPrice(round?.downPrice)} onClick={() => choose("down")} className="min-h-16 rounded-xl border-2 border-destructive bg-destructive/15 px-2 py-1 text-center font-display text-sm font-black text-destructive">▼ {t("BAJA")} {active && validPrice(round?.downPrice) ? `${Math.round(round.downPrice * 100)}%` : "—"}<span className="block text-[10px] font-bold">{t("$10 → {p} si aciertas", { p: dollars(active && validPrice(round?.downPrice) ? 10 / round.downPrice : undefined) })}</span></button>
    </span>
    <div className="relative mt-2 flex items-start justify-between gap-2 text-[11px] text-hot-muted"><p className="max-w-64">{t(active ? "Premio estimado, no ganancia neta. El monto se revisa antes de confirmar." : paused ? "Reanuda para ver la ronda actual y elegir un lado." : "La ronda aparecerá cuando esté disponible; puedes seguir explorando.")}</p><button type="button" onClick={() => setPaused((p) => !p)} aria-label={t(paused ? "Reanudar datos en vivo" : "Pausar datos en vivo")} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-hot-muted/40 px-2 text-hot-foreground">{paused ? <Play size={12} /> : <Pause size={12} />}{t(paused ? "Reanudar" : "Pausar")}</button></div>

    <h2 className="relative mt-4 font-display text-sm font-black uppercase tracking-wide text-bolt-neon">{t("¿Quién decide el resultado?")}</h2>
    <p className="relative mt-1 text-sm leading-6 text-hot-foreground/90">{t("Doble o Nada muestra rondas de Polymarket: sus reglas y el precio de referencia determinan el ganador, no los porcentajes de Sube o Baja.")}</p>

    <div className="relative mt-3 flex flex-wrap items-center gap-2">
      <Link to="/mercados" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-bolt-neon px-4 font-display text-sm font-black uppercase text-bolt-ink shadow-[0_0_20px_-4px_var(--bolt-neon)]">{t("Ver rondas en vivo")}<ArrowRight size={15} aria-hidden /></Link>
      <Link to={lang === "en" ? "/en/blog/double-or-nothing-who-decides-result" : "/blog/doble-o-nada-quien-decide-resultado"} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-hot-foreground underline underline-offset-4">{t("Cómo se decide el resultado")}</Link>
    </div>

    <p className="relative mt-2 text-xs text-hot-muted">{t("Mira sin registrarte · Rondas de 5 min, 15 min y 4 h")}</p>
    {askLogin && <HostedSession fallback={<p role="status" className="relative mt-2 text-sm">{t("Preparando acceso…")}</p>}><LoginSheet open={askLogin} onOpenChange={setAskLogin} title={t("Entra para confirmar tu jugada")} body={t("Al entrar te traemos de vuelta a esta jugada, lista para confirmar.")} /></HostedSession>}
  </section>;
}