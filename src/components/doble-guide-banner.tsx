import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useI18n, useT } from "@/lib/i18n";
import { useLiveRounds } from "@/lib/predict-rounds-query";
import { useLivePrices } from "@/hooks/use-live-price";
import { usePriceToBeatInfo } from "@/hooks/use-price-to-beat";
import { requestSessionEngine, useHostedSession } from "@/lib/session-host";
import { HostedSession } from "@/components/session-host";
import { LoginSheet } from "@/components/login-nudge";
import { peekPendingPlay, savePendingPlay } from "@/lib/resume-deposit";
import { MarketWait } from "@/components/market-wait";
import { OddsDuel, type OddsPoint } from "@/components/price-chart";
import { canPlayRound, displayPredictPrice, roundWaitMessage, type PredictSide } from "@/lib/predict";

const live = <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-bolt-neon" />;

const dollars = (n: number | undefined) => n && Number.isFinite(n) ? `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : "—";
const validPrice = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1;

/** Live BTC 5m preview. Picking a side saves only an intent: the normal ticket still quotes, reviews and signs. */
export function DobleGuideBanner({ context = "guide" }: { context?: "guide" | "article" }) {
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
  const playable = active && canPlayRound(round);
  const waiting = roundWaitMessage(round, fresh, query.dataUpdatedAt > 0);
  const seconds = round ? Math.max(0, Math.ceil(round.closeTime - now / 1000)) : null;
  const clock = seconds === null ? "—:—" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  useEffect(() => {
    if (!picked || !session?.authenticated || !session.walletAddress || navigated.current) return;
    navigated.current = true;
    void navigate({ to: "/mercados" });
  }, [picked, session?.authenticated, session?.walletAddress, navigate]);
  const choose = (side: PredictSide) => {
    if (!playable || !round || Date.now() >= round.closeTime * 1000 || Date.now() - query.dataUpdatedAt >= 15_000) return;
    const price = side === "up" ? round.upPrice : round.downPrice;
    if (!validPrice(price)) return;
    savePendingPlay({ market: "BTC", window: "5m", side, amount: "10", roundId: round.marketId });
    setPicked(true);
    if (!session?.authenticated || !session.walletAddress) { requestSessionEngine(); setAskLogin(true); }
  };
  return <section aria-label={t("Ronda BTC 5 min")} className="mt-4 rounded-xl border border-bolt-neon/40 bg-hot-surface p-3 leading-normal text-hot-foreground sm:p-4">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-bold">{active && live}<span>{t(paused ? "En pausa" : active ? "En vivo" : "Esperando ronda")} · BTC · 5 min</span></span>
      <div className="flex shrink-0 items-center gap-1">
        <span role="timer" aria-label={t("Tiempo restante")} className="font-display text-xs font-bold tabular-nums text-bolt">⏱ {clock}</span>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={t(paused ? "Reanudar datos en vivo" : "Pausar datos en vivo")} title={t(paused ? "Reanudar" : "Pausar")} className="inline-flex size-11 items-center justify-center rounded-lg text-hot-muted">{paused ? <Play size={14} /> : <Pause size={14} />}</button>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3 text-xs text-hot-muted">
      <div>{t("Precio a batir")}<strong className="ml-1 inline-block font-semibold tabular-nums text-bolt!">{dollars(active ? ptb?.price : undefined)}</strong></div>
      <div>{t("Precio actual")}<strong className="ml-1 inline-block font-semibold tabular-nums text-hot-foreground!">{dollars(active ? displayPrice : undefined)}</strong></div>
    </div>
    <GuideDuel key={round?.marketId ?? "waiting"} waiting={waiting} playable={playable} paused={paused} active={active} up={round?.upPrice} down={round?.downPrice} />
    <div className="mt-2 grid grid-cols-2 gap-2">
      <button type="button" aria-label={t("Elegir Sube")} disabled={!playable} onClick={() => choose("up")} className="min-h-11 rounded-lg border border-bolt-neon/60 bg-bolt-neon/10 px-2 py-2 text-center font-display text-sm font-bold text-bolt-neon disabled:opacity-50">▲ {t("SUBE")} {active && displayPredictPrice(round?.upPrice) ? `${Math.round(round.upPrice * 100)}%` : "—"}<span className="block text-[11px] font-medium">{t("$10 → {p} si aciertas", { p: dollars(active && validPrice(round?.upPrice) ? 10 / round.upPrice : undefined) })}</span></button>
      <button type="button" aria-label={t("Elegir Baja")} disabled={!playable} onClick={() => choose("down")} className="min-h-11 rounded-lg border border-destructive/60 bg-destructive/10 px-2 py-2 text-center font-display text-sm font-bold text-destructive disabled:opacity-50">▼ {t("BAJA")} {active && displayPredictPrice(round?.downPrice) ? `${Math.round(round.downPrice * 100)}%` : "—"}<span className="block text-[11px] font-medium">{t("$10 → {p} si aciertas", { p: dollars(active && validPrice(round?.downPrice) ? 10 / round.downPrice : undefined) })}</span></button>
    </div>
    <p className="mt-2 text-[11px] leading-4 text-hot-muted">{t("Premio estimado, no ganancia neta.")}</p>
    <div className="mt-1 flex flex-wrap items-center gap-x-4">
      <Link to="/mercados" className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-bolt-neon">{t("Ver rondas en vivo")}<ArrowRight size={13} aria-hidden /></Link>
      <Link to={context === "article" ? (lang === "en" ? "/en/guides/prediction-markets" : "/guias/mercados-de-prediccion") : (lang === "en" ? "/en/blog/double-or-nothing-who-decides-result" : "/blog/doble-o-nada-quien-decide-resultado")} className="inline-flex min-h-11 items-center text-xs text-hot-foreground! underline underline-offset-4">{context === "article" ? (lang === "en" ? "Full guide" : "Guía completa") : t("Cómo se decide")}</Link>
    </div>
    {askLogin && <HostedSession fallback={<p role="status" className="relative mt-2 text-sm">{t("Preparando acceso…")}</p>}><LoginSheet open={askLogin} onOpenChange={setAskLogin} title={t("Entra para confirmar tu jugada")} body={t("Al entrar te traemos de vuelta a esta jugada, lista para confirmar.")} /></HostedSession>}
  </section>;
}

/** Observe only this round's real odds; pausing freezes the last observed duel. */
function GuideDuel({ active, up, down, waiting, paused, playable }: { playable: boolean; waiting: string; paused: boolean; active: boolean; up: number | null | undefined; down: number | null | undefined }) {
  const t = useT();
  const [observed, setObserved] = useState<{ series: OddsPoint[]; odds: { up: number; down: number } } | null>(null);
  useEffect(() => {
    if (!active || !displayPredictPrice(up) || !displayPredictPrice(down) || up + down <= 0) return;
    setObserved((previous) => ({ series: [...(previous?.series ?? []), { t: Date.now(), up: up / (up + down) }].slice(-300), odds: { up, down } }));
  }, [active, up, down]);
  return <div className="mt-2 rounded-lg border border-hot-muted/15" aria-label={t("Duelo")}>
    {observed ? <><OddsDuel compact animate={active} series={observed.series} odds={observed.odds} />{!paused && !playable && <MarketWait text={waiting} className="px-2 pb-2 text-hot-muted" />}</> : <MarketWait text={paused ? "En pausa" : waiting} spinning={!paused} className="h-24 justify-center text-hot-muted" />}
  </div>;
}
