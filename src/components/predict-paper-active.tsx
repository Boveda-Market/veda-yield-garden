import { ArrowDownRight, ArrowUpRight, FlaskConical } from "lucide-react";
import { useEffect, useState } from "react";
import { TokenIcon } from "@/components/token-icon";
import { useT } from "@/lib/i18n";
import { displayPredictPrice, type LiveRound } from "@/lib/predict";
import { paperValue } from "@/lib/predict-paper";

type ActivePaper = {
  id: string; asset: string; window: string; side: "up" | "down"; entryPrice: number;
  costMicro: string; valueMicro: string; state: string; roundCloseAt?: number;
};

/** Display-only automatic positions. Closed tests stay in the history, never in these cards. */
export function PredictPaperActive({ plays, rounds = [], fresh = false }: { plays: readonly ActivePaper[]; rounds?: readonly LiveRound[]; fresh?: boolean }) {
  const t = useT();
  const [now, setNow] = useState(0);
  const running = plays.some((p) => p.state === "open");
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  const open = plays.filter((p) => p.state === "open");
  if (!open.length) return null;
  return <div className="mt-3 space-y-2">{open.map((p) => {
    const up = p.side === "up", Icon = up ? ArrowUpRight : ArrowDownRight;
    // A matching coin/window alone is insufficient: never borrow odds from the next round.
    const round = fresh && now > 0 && (p.roundCloseAt ?? 0) > now ? rounds.find((r) => r.asset === p.asset && r.window === p.window && r.closeTime * 1000 === p.roundCloseAt) : undefined;
    const odds = round && displayPredictPrice(round.upPrice) && displayPredictPrice(round.downPrice) ? round : null;
    const price = odds ? (up ? odds.upPrice : odds.downPrice) : null;
    const cost = BigInt(p.costMicro);
    const entryMicro = Math.round(p.entryPrice * 1e6);
    const value = displayPredictPrice(price) && entryMicro > 0 ? paperValue(cost * 1_000_000n / BigInt(entryMicro), price) : BigInt(p.valueMicro);
    const pnl = value - cost;
    const change = cost > 0n ? Number(pnl * 10_000n / cost) / 100 : null;
    const left = now > 0 && p.roundCloseAt ? Math.max(0, Math.ceil((p.roundCloseAt - now) / 1000)) : null;
    const money = (v: string | bigint) => `$${(Number(v) / 1e6).toFixed(2)}`;
    return <article key={p.id} aria-label={t("Prueba automática en curso")} className="rounded-lg border border-border bg-card p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><TokenIcon symbol={p.asset} size={22} />{p.asset}
            <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}><Icon size={14} aria-hidden />{t(up ? "Sube" : "Baja")}</span>
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">{p.window === "4h" ? "4 h" : p.window === "15m" ? "15 min" : "5 min"} · {t("Entrada")} {Math.round(p.entryPrice * 100)}%</p>
        </div>
        <div className="text-right">
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{t("En curso")}</span>
          {left !== null && <p className="mt-2 text-xs tabular-nums text-muted-foreground">{t("Restante")} <strong className="text-foreground">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</strong></p>}
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-muted/50 p-2.5">
        <div className="flex justify-between gap-2 text-sm font-semibold tabular-nums">
          <span className="text-success">{t("Sube")} {odds ? `${Math.round(odds.upPrice! * 100)}%` : "—"}</span>
          <span className="text-destructive">{t("Baja")} {odds ? `${Math.round(odds.downPrice! * 100)}%` : "—"}</span>
        </div>
        {odds && <div aria-hidden className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-destructive"><span className="bg-success" style={{ width: `${odds.upPrice! * 100}%` }} /></div>}
        <p className="mt-1.5 text-[11px] text-muted-foreground">{t(odds ? "Porcentajes en vivo de esta ronda" : "Esperando porcentajes de esta ronda…")}</p>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{t("Valor simulado")}</p>
      <p className="font-display text-3xl font-semibold tabular-nums">{money(value)}</p>
      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs tabular-nums">
        <span className="text-muted-foreground">{t("Pones")} {money(p.costMicro)}</span>
        <span className="text-muted-foreground">PnL <strong className={pnl < 0n ? "text-destructive" : pnl > 0n ? "text-success" : "text-foreground"}>{pnl === 0n ? "" : pnl < 0n ? "−" : "+"}{money(pnl < 0n ? -pnl : pnl)}{change !== null ? ` (${change > 0 ? "+" : ""}${change.toFixed(2)}%)` : ""}</strong></span>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">{t("PnL estimado antes de comisiones. El cierre lo registra el automático.")}</p>
      <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground"><FlaskConical size={14} className="shrink-0" aria-hidden />{t("Prueba automática · Sin dinero real")}</p>
    </article>;
  })}</div>;
}