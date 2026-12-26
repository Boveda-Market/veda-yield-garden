import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ArrowDownRight, Pause, Play } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { useLiveRounds } from "@/lib/predict-rounds-query";
import { useLivePrices } from "@/hooks/use-live-price";
import { usePriceToBeatInfo } from "@/hooks/use-price-to-beat";
import { requestSessionEngine, useHostedSession } from "@/lib/session-host";
import { RollingNumber } from "@/components/rolling-number";
import { FirstPlayJourney } from "@/components/first-play-journey";
import { peekPendingPlay, savePendingPlay } from "@/lib/resume-deposit";
import { MarketWait } from "@/components/market-wait";
import { OddsDuel, type OddsPoint } from "@/components/price-chart";
import { PREDICT_MIN_USDC, canPlayRound, displayPredictPrice, roundWaitMessage, type PredictSide } from "@/lib/predict";

const live = <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-bolt-neon" />;

const dollars = (n: number | undefined) => n && Number.isFinite(n) ? `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : "—";
const validPrice = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1;

/** Live BTC 5m preview. Picking a side saves only an intent: the normal ticket still quotes, reviews and signs. */
export function DobleGuideBanner({ context = "guide" }: { context?: "guide" | "article" }) {
  const t = useT();
  const { lang } = useI18n();
  const session = useHostedSession();
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(0);
  const [askLogin, setAskLogin] = useState(false);
  const [amount, setAmount] = useState(String(PREDICT_MIN_USDC));
  const [firstSide, setFirstSide] = useState<PredictSide>("up");
  const query = useLiveRounds(!paused);
  const prices = useLivePrices();
  const [displayPrice, setDisplayPrice] = useState<number>();
  useEffect(() => { if (!paused) setDisplayPrice(prices.BTC); }, [prices.BTC, paused]);
  useEffect(() => {
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const p = peekPendingPlay();
    if (p?.market === "BTC" && p.window === "5m") requestSessionEngine();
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
  const playable = active && canPlayRound(round);
  const waiting = roundWaitMessage(round, fresh, query.dataUpdatedAt > 0);
  const seconds = round ? Math.max(0, Math.ceil(round.closeTime - now / 1000)) : null;
  const clock = seconds === null ? "—:—" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const choose = (side: PredictSide) => {
    if (!playable || !round || Date.now() >= round.closeTime * 1000 || Date.now() - query.dataUpdatedAt >= 15_000) return;
    const price = side === "up" ? round.upPrice : round.downPrice;
    if (!validPrice(price)) return;
    if (!session?.authenticated) { setFirstSide(side); setAskLogin(true); return; }
    savePendingPlay({ market: "BTC", window: "5m", side, amount, roundId: round.marketId, followLiveRound: true });
    requestSessionEngine();
  };
  return <section data-audio-skip aria-label={t("Ronda BTC 5 min")} className="article-predict mt-4 rounded-3xl border border-hot-muted/30 bg-hot-surface p-3 leading-normal text-hot-foreground sm:p-4">
    <div className="mb-1 flex items-center justify-between gap-2">
      <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-hot-muted">{active && live}{t(paused ? "En pausa" : active ? "En vivo" : "Esperando ronda")} · BTC · 5 min</span>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-label={t(paused ? "Reanudar datos en vivo" : "Pausar datos en vivo")} title={t(paused ? "Reanudar" : "Pausar")} className="inline-flex size-11 items-center justify-center rounded-lg text-hot-muted">{paused ? <Play size={14} /> : <Pause size={14} />}</button>
    </div>
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0"><p className="text-xs text-hot-muted">{t("Precio actual")}</p><RollingNumber value={active ? displayPrice : undefined} className="font-display text-[1.75rem] font-bold leading-tight sm:text-4xl" /></div>
      <div role="timer" aria-label={t("Tiempo restante")} className="flex shrink-0 gap-1 text-center"><span className="sr-only">{clock}</span>{[[seconds === null ? "--" : String(Math.floor(seconds / 60)).padStart(2, "0"), t("MIN")], [seconds === null ? "--" : String(seconds % 60).padStart(2, "0"), t("SEG")]].map(([value, label]) => <div key={label} aria-hidden className="min-w-10 rounded-2xl bg-hot-muted/10 px-1.5 py-1.5 sm:min-w-12"><p className="font-display text-2xl font-bold tabular-nums sm:text-3xl">{value}</p><p className="text-[9px] font-semibold text-hot-muted">{label}</p></div>)}</div>
    </div>
    <p className="mt-2"><span className="inline-flex rounded-full bg-strike/15 px-2 py-0.5 text-xs font-bold tabular-nums">🎯 {t("Precio a batir")}: {dollars(active ? ptb?.price : undefined)}</span></p>
    <div className="mt-3 flex items-center gap-2" role="group" aria-label={t("Jugada rápida")}>
      <span className="shrink-0 text-xs font-semibold text-hot-muted">{t("Jugada rápida")}</span>
      <div className="grid flex-1 grid-cols-4 gap-1.5">{[5, 10, 20, 50].map((v) => <button key={v} type="button" aria-pressed={Number(amount) === v} onClick={() => setAmount(String(v))} className={`min-h-11 rounded-full border py-1.5 text-sm font-bold tabular-nums transition ${Number(amount) === v ? "border-hot-foreground bg-hot-foreground text-hot-surface" : "border-hot-muted/30 text-hot-foreground"}`}>${v}</button>)}</div>
    </div>
    <div className="mt-2 grid grid-cols-2 gap-2 sm:gap-3">
      {(["up", "down"] as const).map((side) => {
        const up = side === "up", price = up ? round?.upPrice : round?.downPrice;
        const Icon = up ? ArrowUpRight : ArrowDownRight;
        return <button key={side} type="button" aria-label={t(up ? "Elegir Sube" : "Elegir Baja")} disabled={!playable} onClick={() => choose(side)} className={`rounded-2xl border-2 p-2.5 text-left transition active:scale-[0.97] disabled:opacity-50 sm:p-3 ${up ? "border-success/40 bg-success/5 text-success" : "border-destructive/40 bg-destructive/5 text-destructive"}`}>
          <span className="flex items-center justify-between gap-1"><span className="inline-flex items-center gap-1 font-display text-lg font-bold sm:text-xl">{t(up ? "Sube" : "Baja")}<Icon size={18} /></span><span className="font-display text-2xl font-bold tabular-nums sm:text-3xl">{active && displayPredictPrice(price) ? `${Math.round(price * 100)}%` : "—"}</span></span>
          <span className={`mt-1 block rounded-xl px-2 py-1.5 text-xs font-semibold tabular-nums ${up ? "bg-success/15" : "bg-destructive/15"}`}><span className="block">{t("Con ${a} recibes", { a: amount })}</span><span className="block text-lg font-bold">≈{dollars(active && validPrice(price) ? Number(amount) / price : undefined)}</span></span>
        </button>;
      })}
    </div>
    <div className="mt-3 border-t border-hot-muted/20 pt-2"><GuideDuel key={round?.marketId ?? "waiting"} reference={active ? ptb?.price : undefined} waiting={waiting} playable={playable} paused={paused} active={active} up={round?.upPrice} down={round?.downPrice} /></div>
    <p className="mt-2 text-[11px] leading-4 text-hot-muted">{t("Premio estimado, no ganancia neta.")}</p>
    <div className="mt-1 flex flex-wrap items-center gap-x-4">
      <Link to="/mercados" className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-bolt-neon">{t("Ver rondas en vivo")}<ArrowRight size={13} aria-hidden /></Link>
      <Link to={context === "article" ? (lang === "en" ? "/en/guides/prediction-markets" : "/guias/mercados-de-prediccion") : (lang === "en" ? "/en/blog/double-or-nothing-who-decides-result" : "/blog/doble-o-nada-quien-decide-resultado")} className="inline-flex min-h-11 items-center text-xs text-hot-foreground! underline underline-offset-4">{context === "article" ? (lang === "en" ? "Full guide" : "Guía completa") : t("Cómo se decide")}</Link>
    </div>
    {askLogin && <FirstPlayJourney initialAmount={amount} side={firstSide} round={round ?? null} fresh={fresh} onClose={() => setAskLogin(false)} />}
  </section>;
}

/** Observe only this round's real odds; pausing freezes the last observed duel. */
function GuideDuel({ active, up, down, waiting, paused, playable, reference }: { reference?: number | undefined; playable: boolean; waiting: string; paused: boolean; active: boolean; up: number | null | undefined; down: number | null | undefined }) {
  const t = useT();
  const [observed, setObserved] = useState<{ series: OddsPoint[]; odds: { up: number; down: number } } | null>(null);
  useEffect(() => {
    if (!active || !displayPredictPrice(up) || !displayPredictPrice(down) || up + down <= 0) return;
    setObserved((previous) => ({ series: [...(previous?.series ?? []), { t: Date.now(), up: up / (up + down) }].slice(-300), odds: { up, down } }));
  }, [active, up, down]);
  return <div className="mt-2 rounded-lg border border-hot-muted/15" aria-label={t("Duelo")}>
    {observed ? <><OddsDuel compact animate={active} reference={reference} referenceLabel={t("A batir")} series={observed.series} odds={observed.odds} />{!paused && !playable && <MarketWait text={waiting} className="px-2 pb-2 text-hot-muted" />}</> : <MarketWait text={paused ? "En pausa" : waiting} spinning={!paused} className="h-24 justify-center text-hot-muted" />}
  </div>;
}
