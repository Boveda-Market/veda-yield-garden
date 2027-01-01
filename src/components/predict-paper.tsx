import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDownRight, ArrowUpRight, FlaskConical } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { PredictPaperCards } from "@/components/predict-paper-cards";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { usePaperAuto } from "@/hooks/use-paper-auto";
import { useT } from "@/lib/i18n";
import { WINDOW_SECONDS, canPlayRound, type LiveRound, type PredictSide } from "@/lib/predict";
import { guardRound } from "@/lib/predict-guard";
import { savePaperPlay } from "@/lib/predict-paper.functions";
import { paperSavePlay, paperSaveStage } from "@/lib/predict-paper-save";
import { paperEligible, paperLevels, paperOpen, paperPrice, paperStep, readPaper, readPaperTotal, resetPaperTotal, subscribePaper, writePaper, type PaperEvent, type PaperPlay } from "@/lib/predict-paper";

const NONE: PaperPlay[] = [];
const QUICK = [5, 10, 20, 50];
const usd = (micro: string | bigint) => (Number(micro) / 1e6).toFixed(2);
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const day = (at: number) => new Date(at).toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const hour = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/**
 * Operator's private test: real round triggers freeze the pretend play, without the real executable-offer gate.
 * It never quotes, signs or moves money, and renders nothing for any other account.
 */
export function PredictPaper({ rounds, round, fresh }: { rounds: readonly LiveRound[]; round: LiveRound | null; fresh: boolean }) {
  const t = useT();
  const session = useBovedaSession();
  const wallet = session.walletAddress;
  const allowed = session.authenticated && !!wallet && paperEligible(session.security?.email);
  const plays = useSyncExternalStore(subscribePaper, () => readPaper(allowed ? wallet : null), () => NONE);
  const totalMicro = useSyncExternalStore(subscribePaper, () => readPaperTotal(allowed ? wallet : null), () => "0");
  const [amount, setAmount] = useState(5);
  const [now, setNow] = useState(0);
  const [budgetText, setBudgetText] = useState("100");
  const live = useRef({ rounds, fresh });
  live.current = { rounds, fresh };
  const save = useServerFn(savePaperPlay);
  const search = useSearch({ strict: false });
  const window = search.paperWindow === "5m" || search.paperWindow === "15m" || search.paperWindow === "4h" ? search.paperWindow : null;
  const navigate = useNavigate({ from: "/mercados" });
  const auto = usePaperAuto(allowed && wallet ? wallet : null, window);
  const changeWindow = (w: "5m" | "15m" | "4h" | null) => { void navigate({ search: (prev) => { const { paperWindow: _old, ...rest } = prev; return w ? { ...rest, paperWindow: w } : rest; }, replace: true, resetScroll: false }); };
  const tried = useRef(new Map<string, number>());
  // Keep ticking after a simulated close until the round's remaining odds are recorded and saved.
  const running = plays.some((p) => !p.done || (p.synced ?? 0) < 2);

  useEffect(() => {
    if (!allowed || !wallet || !running) return;
    const tick = () => {
      const at = Date.now();
      setNow(at);
      // Stale odds are never used as an observation; only the round's own end is applied while they are stale.
      writePaper(wallet, (list) => { let changed = false; const next = list.map((p) => { const n = paperStep(p, live.current.fresh ? paperPrice(live.current.rounds, p) : null, at); if (n !== p) changed = true; return n; }); return changed ? next : list; });
      // Copy finished tests to the account's private analysis record: once at the close, once when the round ends.
      let sent = 0;
      for (const p of readPaper(wallet)) {
        const stage = paperSaveStage(p, at);
        if (!stage || (p.synced ?? 0) >= stage || sent >= 3 || at - (tried.current.get(p.id) ?? 0) < 30_000) continue;
        const play = paperSavePlay(p);
        tried.current.set(p.id, at);
        const mark = () => writePaper(wallet, (list) => list.some((x) => x.id === p.id && (x.synced ?? 0) < stage) ? list.map((x) => x.id === p.id ? { ...x, synced: stage } : x) : list);
        // A test that cannot be read as a valid record is never retried.
        if (!play) { mark(); continue; }
        sent++;
        void save({ data: { wallet, final: stage === 2, play } }).then(() => { tried.current.delete(p.id); mark(); }, () => undefined);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [allowed, wallet, running, save]);

  if (!allowed || !wallet) return null;
  const seconds = round ? WINDOW_SECONDS[round.window] : null;
  const canStart = !!round && fresh && guardRound(seconds) && canPlayRound(round);
  const start = (side: PredictSide) => { if (!round) return; const p = paperOpen(round, side, BigInt(amount) * 1_000_000n, Date.now()); if (p) writePaper(wallet, (list) => [...list, p]); };
  const text = (e: PaperEvent) => {
    const v = usd(e.valueMicro), f = e.floorMicro ? usd(e.floorMicro) : "";
    switch (e.kind) {
      case "start": return t("Entrada de prueba registrada. Las reglas ya vigilan.");
      case "watch": return t("Terminó la espera: las reglas ya vigilan. Valor ${v}.", { v });
      case "shield": return t("Tocó +20%: ganancia protegida activa. Piso ${f}.", { f });
      case "raise": return t("Nuevo máximo ${p}: el piso sube a ${f}.", { p: usd(e.peakMicro), f });
      case "pause": return t("Tramo final: cierre automático en pausa. Valor ${v}.", { v });
      case "held": return e.rule === "stop" ? t("Disparo del límite de pérdida con valor ${v}: quedó bajo el límite, la regla actual no cerraría. Reintenta cada 10 s.", { v }) : t("Disparo de ganancia protegida con valor ${v}: quedó bajo el piso ${f}, la regla actual no cerraría. Reintenta cada 10 s.", { v, f });
      case "closed": return e.rule === "take" ? t("Cierre simulado por meta de +30%: ${v}.", { v }) : e.rule === "stop" ? t("Cierre simulado por límite de pérdida: ${v}.", { v }) : t("Cierre simulado por ganancia protegida: ${v}.", { v });
      case "ended": return t("La ronda terminó sin cierre automático. Último valor observado: ${v}.", { v });
    }
  };
  const shown = [...plays].reverse().slice(0, 6);
  const manual = BigInt(totalMicro), autoPnl = BigInt(auto.state?.pnlMicro ?? "0");
  const total = manual + autoPnl;
  const signed = (v: bigint) => v === 0n ? "$0.00" : `${v < 0n ? "−" : "+"}$${usd(v < 0n ? -v : v)}`;
  const autoOn = !!auto.state?.enabled;
  const budget = auto.state?.budget ?? null;
  const net = BigInt(budget?.netMicro ?? "0");
  const newBudget = /^\d{1,5}$/.test(budgetText) ? Number(budgetText) : NaN;
  const budgetOk = newBudget >= 5 && newBudget <= 10_000;

  return <section aria-label={t("Prueba sin dinero")} className="rounded-2xl border border-dashed border-border bg-card p-3 sm:p-4">
    <div className="flex flex-wrap items-center gap-2">
      <FlaskConical size={16} className="shrink-0 text-primary" aria-hidden />
      <h3 className="font-display text-base font-bold">{t("Prueba sin dinero")}</h3>
      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t("Solo tu cuenta")}</span>
    </div>
    <p className="mt-1 text-xs text-muted-foreground">{t("Solo tu cuenta · Sin dinero real. Los resultados se guardan para análisis.")}</p>

    <div className="mt-3 rounded-xl border border-border p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="min-w-0 text-sm font-semibold">{t("Automático con la app cerrada")}</p>
        <button type="button" role="switch" aria-checked={autoOn} aria-label={t("Pruebas automáticas")} disabled={!auto.state || auto.busy} onClick={() => auto.setEnabled(!autoOn)} className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${autoOn ? "bg-primary" : "bg-muted-foreground/40"}`}><span aria-hidden className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-background transition-transform ${autoOn ? "translate-x-5" : ""}`} /></button>
      </div>
      <p role="status" className="mt-1 text-xs font-semibold text-muted-foreground">{auto.failed ? t("No se pudo actualizar el modo automático. Inténtalo de nuevo.") : !auto.state ? t("Cargando el modo automático…") : autoOn ? budget?.paused ? t("En pausa: el presupuesto simulado se agotó.") : t("Encendido. Puede tardar hasta 15 minutos en empezar.") : t("Apagado. Las pruebas automáticas ya abiertas terminan su ronda.")}</p>
      {budget && <div className="mt-3 rounded-xl bg-muted p-3">
        <p className="text-xs font-semibold text-muted-foreground">{t("Ganancia neta acumulada")}</p>
        <p role="status" aria-label={t("Ganancia neta acumulada")} className={`font-display text-2xl font-bold tabular-nums ${net < 0n ? "text-destructive" : net > 0n ? "text-success" : "text-foreground"}`}>{signed(net)}</p>
        <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">{budget.windows.map((w) => t("{w}: {v} en {n} jugadas", { w: w.window === "4h" ? "4 h" : w.window === "15m" ? "15 min" : "5 min", v: signed(BigInt(w.netMicro)), n: String(w.plays) })).join(" · ")}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{t("Después de comisiones estimadas, desde el último reinicio del presupuesto.")}</p>
      </div>}
      <PredictPaperCards plays={auto.state?.plays ?? []} rounds={rounds} fresh={fresh} onDismiss={auto.dismissCard} dismissing={auto.dismissing} window={window} onWindow={changeWindow} count={auto.finishedCount} loading={auto.historyLoading} hasMore={!!auto.hasMore} loadingMore={auto.loadingMore} onMore={auto.loadMore} onClear={auto.clearCards} clearing={auto.clearingCards} />
      {budget && <div className="mt-4 border-t border-border pt-3"><p className="text-sm font-semibold">{t("Presupuesto y recargas")}</p><div>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">{t("Presupuesto simulado")}</p>
        <p role="status" aria-label={t("Saldo del presupuesto simulado")} className={`font-display text-base font-bold tabular-nums ${BigInt(budget.balanceMicro) < BigInt(budget.budgetMicro) ? "text-destructive" : BigInt(budget.balanceMicro) > BigInt(budget.budgetMicro) ? "text-success" : "text-foreground"}`}>{signed(BigInt(budget.balanceMicro)).replace("+", "")} <span className="text-xs font-semibold text-muted-foreground">{t("de ${b}", { b: usd(budget.budgetMicro) })}</span></p>
        <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">{t("{n} jugadas · Resultado: {r} · Comisiones estimadas: −${f}", { n: String(budget.plays), r: signed(BigInt(budget.pnlMicro)), f: usd(budget.feesMicro) })}</p>
        {budget.fundings.times > 0 && <p role="status" aria-label={t("Fondos añadidos a la prueba")} className="mt-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground">{t(budget.fundings.times === 1 ? "Fondos añadidos: {n} vez · Total: ${v}" : "Fondos añadidos: {n} veces · Total: ${v}", { n: String(budget.fundings.times), v: usd(budget.fundings.totalMicro) })}{budget.fundings.lastAt !== null && budget.fundings.lastMicro !== null ? ` · ${t("Última: ${v} el {d}", { v: usd(budget.fundings.lastMicro), d: day(budget.fundings.lastAt) })}` : ""}</p>}
        {budget.paused && <p role="alert" className="mt-1 text-xs font-semibold text-destructive">{t("Presupuesto agotado: el automático está en pausa. Reinícialo para seguir probando.")}</p>}
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <label className="min-w-0 text-[11px] font-semibold text-muted-foreground">{t("Presupuesto nuevo (dólares)")}
            <input type="text" inputMode="numeric" value={budgetText} onChange={(e) => setBudgetText(e.target.value.replace(/\D/g, "").slice(0, 5))} className="mt-1 block h-11 w-full rounded-xl border border-border bg-background px-3 font-display text-base font-bold tabular-nums text-foreground" />
          </label>
          <Button type="button" variant="outline" size="sm" className="min-h-11" disabled={!budgetOk || auto.funding} onClick={() => auto.setBudget(newBudget)}>{t("Reiniciar presupuesto")}</Button>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{t("Dinero ficticio para medir gastos: cada jugada automática descuenta comisiones estimadas, unos $0.47 si vende y la mitad si la ronda termina sola. Reiniciar empieza la cuenta de nuevo con el monto que escribas, entre $5 y $10,000, y lo anota como fondos añadidos. Si se agota, el automático se pausa y te avisa por Telegram.")}</p>
      </div></div>}
    </div>

    <details className="mt-3 border-t border-border pt-2"><summary className="min-h-11 cursor-pointer text-sm font-semibold">{t("Reglas del automático")}</summary>
      <p className="mt-1 text-xs leading-snug text-muted-foreground">{t("Solo Bitcoin, $5 fijos por intento. 5 min: Empate tardío, sin venta anticipada. 15 min: desde +60% de ganancia, el piso protege el 80% de la ganancia máxima; sin meta fija ni límite de pérdida. No vende en el último minuto. 4 h: en pausa, sin entradas nuevas. Revisa cada 5 s con la app cerrada. Sin dinero real.")}</p>
    <p className="mt-2 text-xs leading-snug text-muted-foreground">{t("Filtros de entrada: exige al menos un cruce previo observado del 50% en la propia ronda. No abre el mismo lado si ya hay una prueba de Bitcoin abierta de la otra duración (5 min o 15 min). También se aplica a la reentrada. Sin pausa de una hora ni freno por rachas de pérdidas.")}</p>
    <p className="mt-2 text-xs leading-snug text-muted-foreground">{t("Consenso de 15 min: la entrada principal exige al menos 2 de 3 señales a favor: mayoría estimada de las tres rondas anteriores, compras o ventas agresivas del último minuto y dirección de Bitcoin de 60 min. Datos faltantes, antiguos o empatados no cuentan a favor. El volumen de 24 h se guarda sin bloquear entradas. No afecta 5 min, la reentrada ni las pruebas abiertas.")}</p>
    <p className="mt-2 text-xs leading-snug text-muted-foreground">{t("En 15 min, +60% de ganancia significa que $5 llegan a $8.00; el piso empieza en $7.40 y sube con nuevos máximos. El cierre usa el valor observado, no garantiza el piso. Si no vende, estima el resultado al terminar con la última lectura: 50% o más cuenta $1 por contrato; si no, $0. Descuenta comisiones estimadas de entrada y, solo si vende, de salida.")}</p>
    <p className="mt-3 text-xs leading-snug text-muted-foreground">{t("Entradas BTC: 5 min, al lado ligeramente atrás solo entre 45.0%–45.9% con 1–2 min restantes; un intento por ronda, sin reentrada ni venta anticipada, con resultado estimado al terminar. 15 min, 33%–36% con 4–10 min restantes y un intento inicial por ronda (v17). 4 h: sin entradas nuevas. Las pruebas anteriores conservan sus reglas.")}</p>
    <p className="mt-2 text-xs leading-snug text-muted-foreground">{t("Reentrada de prueba en 15 min: una sola vez tras un cierre por piso móvil, al lado opuesto solo entre 60% y 69.9%, esperando 60 s y fuera del último minuto. Solo si el premio máximo supera el monto más la comisión estimada. $5, sin ventas anticipadas; resultado estimado al terminar. Se identifica como Reentrada al opuesto y se guarda aparte de v15. Comparte el presupuesto simulado.")}</p>
    </details>
    <details className="mt-3 border-t border-border pt-2"><summary className="min-h-11 cursor-pointer text-sm font-semibold">{t("Prueba manual")}</summary>
    <p className="mt-1 text-xs text-muted-foreground">{t("Prueba manual: meta +30%, límite −35%. Solo avanza con esta pantalla abierta.")}</p>
    <div className="mt-3 rounded-xl bg-muted p-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">{t("Resultado acumulado")}</p>
          <p role="status" aria-label={t("Resultado acumulado")} className={`font-display text-xl font-bold tabular-nums ${total < 0n ? "text-destructive" : total > 0n ? "text-success" : "text-foreground"}`}>{signed(total)}</p>
        </div>
        <Button type="button" variant="outline" size="sm" className="min-h-11" onClick={() => { resetPaperTotal(wallet); auto.reset(); }}>{t("Reiniciar a cero")}</Button>
      </div>
      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{t("Suma ganancias y pérdidas de cierres simulados, manuales y automáticos. Reiniciar no borra la bitácora ni detiene pruebas abiertas.")}</p>
      <p className="mt-1 text-[11px] font-semibold tabular-nums text-muted-foreground">{t("Manuales: {m} · Automáticas: {a} en {n} cierres", { m: signed(manual), a: signed(autoPnl), n: String(auto.state?.closes ?? 0) })}</p>
    </div>
    {canStart && round ? <>
      <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label={t("Monto de prueba")}>{QUICK.map((v) => <button key={v} type="button" aria-pressed={amount === v} onClick={() => setAmount(v)} className={`min-h-10 rounded-full border text-sm font-bold tabular-nums transition active:scale-95 ${amount === v ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground"}`}>${v}</button>)}</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(["up", "down"] as const).map((s) => { const p = s === "up" ? round.upPrice : round.downPrice; const Icon = s === "up" ? ArrowUpRight : ArrowDownRight; return <Button key={s} type="button" variant="outline" className="h-11 justify-between rounded-xl font-bold" onClick={() => start(s)}><span className="inline-flex items-center gap-1">{t(s === "up" ? "Probar Sube" : "Probar Baja")}<Icon size={16} aria-hidden /></span><span className="tabular-nums">{p ? `${Math.round(p * 100)}%` : "—"}</span></Button>; })}
      </div>
    </> : <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-center text-xs text-muted-foreground">{round && !guardRound(seconds) ? t("La prueba usa solo rondas de 5 y 15 minutos.") : t("Esperando una ronda abierta con porcentajes para iniciar la prueba.")}</p>}

    {shown.length > 0 && <ul className="mt-3 space-y-2">{shown.map((p) => {
      const cost = BigInt(p.costMicro), value = BigInt(p.done?.valueMicro ?? p.lastMicro), pnl = value - cost;
      const levels = paperLevels(cost);
      const left = p.closeTime * 1000 - now;
      const state = p.done ? t(p.done.kind === "take" ? "Cierre simulado: meta alcanzada" : p.done.kind === "trail" ? "Cierre simulado: ganancia protegida" : p.done.kind === "stop" ? "Cierre simulado: límite de pérdida" : "Ronda terminada sin cierre")
        : p.holding ? t("Disparo activo: oferta bajo el nivel") : p.paused ? t("En pausa por tramo final") : t("Vigilando");
      const Cell = ({ k, v, tone = "" }: { k: string; v: string; tone?: string }) => <div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</p><p className={`font-display text-sm font-semibold tabular-nums ${tone}`}>{v}</p></div>;
      return <li key={p.id} className="rounded-xl border border-border bg-background/40 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-semibold">{p.asset} · {t(p.side === "up" ? "Sube" : "Baja")} · {p.seconds === 900 ? "15 min" : "5 min"} · ${usd(cost)}</p>
          {!p.done && now > 0 && <span className="shrink-0 font-display text-sm font-bold tabular-nums">{clock(left)}</span>}
        </div>
        <p role="status" className="mt-0.5 text-xs font-semibold text-muted-foreground">{state}</p>
        {p.done && <p className="mt-0.5 text-[11px] text-muted-foreground">{t(p.synced ? "Guardada en tu cuenta para análisis" : "Guardando en tu cuenta…")}</p>}
        <div className="mt-2 grid grid-cols-5 gap-1 text-center">
          <Cell k={t(p.done ? "Final" : "Valor")} v={`$${usd(value)}`} />
          <Cell k="PnL" v={`${pnl < 0n ? "−" : "+"}$${usd(pnl < 0n ? -pnl : pnl)}`} tone={pnl < 0n ? "text-destructive" : "text-success"} />
          <Cell k={t("Máximo")} v={`$${usd(p.peakMicro)}`} />
          <Cell k={t("Meta")} v={`$${usd(levels.take)}`} tone="text-success" />
          <Cell k={t("Límite")} v={`$${usd(levels.stop)}`} tone="text-destructive" />
        </div>
        <ol aria-label={t("Bitácora")} className="mt-2 space-y-1 border-t border-border pt-2 text-[11px] leading-snug text-muted-foreground">{p.events.map((e, i) => <li key={`${e.at}-${i}`} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2"><span className="tabular-nums">{hour(e.at)}</span><span>{text(e)}</span></li>)}</ol>
        <Button type="button" variant="ghost" size="sm" className="mt-1 w-full" onClick={() => writePaper(wallet, (list) => list.filter((x) => x.id !== p.id))}>{t(p.done ? "Borrar esta prueba" : "Detener y borrar esta prueba")}</Button>
      </li>;
    })}</ul>}
    <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t("Usa los porcentajes en vivo de la ronda, sin libro de órdenes: una venta real suele pagar un poco menos. Las pruebas manuales solo avanzan con esta pantalla abierta.")}</p>
    </details>
  </section>;
}
