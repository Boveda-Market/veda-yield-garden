import { ArrowDownRight, ArrowUpRight, FlaskConical, X } from "lucide-react";
import { useEffect, useState } from "react";
import { TokenIcon } from "@/components/token-icon";
import { useLocale, useT } from "@/lib/i18n";
import { displayPredictPrice, type LiveRound } from "@/lib/predict";
import { paperValue, type PaperEvent } from "@/lib/predict-paper";

type ActivePaper = {
  id: string; asset: string; window: string; side: "up" | "down"; entryPrice: number;
  costMicro: string; valueMicro: string; state: string; roundCloseAt?: number;
  profile?: string | null; openedAt?: number; closedAt?: number | null; peakMicro?: string; floorMicro?: string | null; events?: readonly PaperEvent[];
};

/** Collapsing or dismissing a result never changes the simulated position. */
export function PredictPaperActive({ plays, rounds = [], fresh = false, onDismiss, dismissing = false }: { plays: readonly ActivePaper[]; rounds?: readonly LiveRound[]; fresh?: boolean; onDismiss?: (id: string) => void; dismissing?: boolean }) {
  const t = useT(), locale = useLocale();
  const [now, setNow] = useState(0);
  const running = plays.some((p) => p.state === "open");
  useEffect(() => {
    setNow(Date.now());
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  if (!plays.length) return null;
  return <div className="mt-3 space-y-2">{plays.map((p) => {
    const open = p.state === "open";
    const up = p.side === "up", Icon = up ? ArrowUpRight : ArrowDownRight;
    // A matching coin/window alone is insufficient: never borrow odds from the next round.
    const round = open && fresh && now > 0 && (p.roundCloseAt ?? 0) > now ? rounds.find((r) => r.asset === p.asset && r.window === p.window && r.closeTime * 1000 === p.roundCloseAt) : undefined;
    const odds = round && displayPredictPrice(round.upPrice) && displayPredictPrice(round.downPrice) ? round : null;
    const price = odds ? (up ? odds.upPrice : odds.downPrice) : null;
    const cost = BigInt(p.costMicro);
    const entryMicro = Math.round(p.entryPrice * 1e6);
    const value = displayPredictPrice(price) && entryMicro > 0 ? paperValue(cost * 1_000_000n / BigInt(entryMicro), price) : BigInt(p.valueMicro);
    const pnl = value - cost;
    const change = cost > 0n ? Number(pnl * 10_000n / cost) / 100 : null;
    const left = now > 0 && p.roundCloseAt ? Math.max(0, Math.ceil((p.roundCloseAt - now) / 1000)) : null;
    const money = (v: string | bigint) => `$${(Number(v) / 1e6).toFixed(2)}`;
    const level = (v: string) => { const pct = cost > 0n ? Number((BigInt(v) - cost) * 10_000n / cost) / 100 : 0; return `${money(v)} (${pct > 0 ? "+" : ""}${pct.toFixed(2)}%)`; };
    const net = pnl - (open || p.state === "ended" ? 235_000n : 470_000n);
    const eventText = (e: PaperEvent) => {
      const vars = { v: money(e.valueMicro), f: e.floorMicro ? money(e.floorMicro) : "—" };
      return t(e.kind === "start" ? "Entrada registrada: {v}." : e.kind === "shield" ? "Protección activada. Piso: {f}." : e.kind === "raise" ? "El piso sube a {f}." : e.kind === "pause" ? "Tramo final: cierre anticipado en pausa." : e.kind === "closed" ? e.rule === "trail" ? "Cierre por ganancia protegida: {v}." : e.rule === "stop" ? "Cierre por límite de pérdida: {v}." : "Cierre por meta: {v}." : e.kind === "ended" ? "Ronda terminada. Último valor observado: {v}." : "Valor observado: {v}.", vars);
    };
    const interval = p.window === "4h" ? 14_400_000 : p.window === "15m" ? 900_000 : 300_000;
    const range = now > 0 && p.roundCloseAt ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true }).formatRange(new Date(p.roundCloseAt - interval), new Date(p.roundCloseAt)) : null;
    const elapsed = p.openedAt && now > 0 ? Math.max(0, Math.floor(((open ? now : p.closedAt ?? p.openedAt) - p.openedAt) / 1000)) : null;
    const duration = elapsed === null ? null : elapsed < 60 ? t("{s} s", { s: elapsed }) : t("{m} min {s} s", { m: Math.floor(elapsed / 60), s: elapsed % 60 });
    return <article key={p.id} aria-label={t(open ? "Prueba automática en curso" : "Prueba automática terminada")} className={`rounded-lg border border-border bg-card ${open ? "p-4" : "relative p-3"}`}>
      {!open && onDismiss && <button type="button" aria-label={t("Cerrar tarjeta")} disabled={dismissing} onClick={() => onDismiss(p.id)} className="absolute right-1 top-1 z-10 flex size-11 items-center justify-center rounded-lg text-muted-foreground disabled:opacity-50"><X size={16} aria-hidden /></button>}
      <details key={`${p.id}:${open}`} open={open ? true : undefined} className="group">
      <summary aria-label={t(open ? "Seguimiento y desglose" : "Ver desglose")} className={`min-h-11 cursor-pointer text-xs font-semibold ${open ? "mb-2" : "list-none pr-10"}`}>
        {open ? <>{t("Seguimiento y desglose")} · {p.window === "4h" ? "4 h" : p.window === "15m" ? "15 min" : "5 min"}</> : <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <div className="min-w-0"><p className="text-sm">{p.asset} · {p.window === "4h" ? "4 h" : p.window === "15m" ? "15 min" : "5 min"} · {t(up ? "Sube" : "Baja")}</p><p className="mt-1 text-xs font-normal text-muted-foreground">{t(p.state === "trail" ? "Ganancia protegida" : p.state === "stop" ? "Límite de pérdida" : p.state === "take" ? "Meta alcanzada" : "Ronda terminada")}</p><span className="mt-1 block text-[10px] text-muted-foreground">{t("Ver desglose")} ▾</span></div>
          <strong className={`text-right text-sm tabular-nums ${net < 0n ? "text-destructive" : net > 0n ? "text-success" : "text-foreground"}`}>{net < 0n ? "−" : net > 0n ? "+" : ""}{money(net < 0n ? -net : net)}<span className="block text-[10px] font-normal text-muted-foreground">{t("Neto estimado")}</span></strong>
        </div>}
        {!open && p.profile?.startsWith("opposite-trail-15m-") && <p className="mt-1 text-[11px] font-normal text-muted-foreground">{t("Reentrada al opuesto · Hasta el cierre")}</p>}
        {!open && range && <p className="mt-1 text-[11px] font-normal tabular-nums text-muted-foreground">{t("Ronda {time}", { time: range })}</p>}
      </summary>
      {p.profile?.startsWith("opposite-trail-15m-") && <p className="mt-1 text-xs font-semibold text-muted-foreground">{t("Reentrada al opuesto · Hasta el cierre")}</p>}
      {range && <p className="mt-2 text-xs tabular-nums text-muted-foreground">{t("Ronda {time}", { time: range })}</p>}
      {duration && p.openedAt && <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">{new Date(p.openedAt).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", hour12: true })} · {open ? t("lleva {d}", { d: duration }) : duration}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><TokenIcon symbol={p.asset} size={22} />{p.asset}
            <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}><Icon size={14} aria-hidden />{t(up ? "Sube" : "Baja")}</span>
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">{p.window === "4h" ? "4 h" : p.window === "15m" ? "15 min" : "5 min"} · {t("Entrada")} {Math.round(p.entryPrice * 100)}%</p>
        </div>
        <div className="text-right">
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{t(open ? "En curso" : "Terminada")}</span>
          {open && left !== null && <p className="mt-2 text-xs tabular-nums text-muted-foreground">{t("Restante")} <strong className="text-foreground">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</strong></p>}
        </div>
      </div>
      {open && <div className="mt-3 rounded-lg bg-muted/50 p-2.5">
        <div className="flex justify-between gap-2 text-sm font-semibold tabular-nums">
          <span className="text-success">{t("Sube")} {odds ? `${Math.round(odds.upPrice! * 100)}%` : "—"}</span>
          <span className="text-destructive">{t("Baja")} {odds ? `${Math.round(odds.downPrice! * 100)}%` : "—"}</span>
        </div>
        {odds && <div aria-hidden className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-destructive"><span className="bg-success" style={{ width: `${odds.upPrice! * 100}%` }} /></div>}
        <p className="mt-1.5 text-[11px] text-muted-foreground">{t(odds ? "Porcentajes en vivo de esta ronda" : "Esperando porcentajes de esta ronda…")}</p>
      </div>}
      <p className="mt-3 text-xs text-muted-foreground">{t("Valor simulado")}</p>
      <p className="font-display text-3xl font-semibold tabular-nums">{money(value)}</p>
      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs tabular-nums">
        <span className="text-muted-foreground">{t("Pones")} {money(p.costMicro)}</span>
        <span className="text-muted-foreground">PnL <strong className={pnl < 0n ? "text-destructive" : pnl > 0n ? "text-success" : "text-foreground"}>{pnl === 0n ? "" : pnl < 0n ? "−" : "+"}{money(pnl < 0n ? -pnl : pnl)}{change !== null ? ` (${change > 0 ? "+" : ""}${change.toFixed(2)}%)` : ""}</strong></span>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">{t("PnL estimado antes de comisiones. El cierre lo registra el automático.")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-2.5 text-xs"><p>{t("Máximo")}<strong className="mt-1 block tabular-nums">{p.peakMicro ? level(p.peakMicro) : "—"}</strong></p><p>{t("Piso protegido")}<strong className="mt-1 block tabular-nums">{p.floorMicro ? level(p.floorMicro) : t("Sin activar")}</strong></p></div>
      {!!p.events?.length && <details open className="mt-2"><summary className="min-h-11 cursor-pointer text-xs font-semibold">{t("Bitácora")}</summary><ol aria-label={t("Bitácora de la prueba")} className="space-y-1.5 text-[11px] text-muted-foreground">{p.events.map((e, i) => <li key={`${e.at}:${i}`} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2"><time className="tabular-nums">{new Date(e.at).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time><span>{eventText(e)}</span></li>)}</ol></details>}
      <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground"><FlaskConical size={14} className="shrink-0" aria-hidden />{t("Prueba automática · Sin dinero real")}</p>
      </details>
    </article>;
  })}</div>;
}