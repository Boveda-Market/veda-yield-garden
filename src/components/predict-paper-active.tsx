import { ArrowDownRight, ArrowUpRight, FlaskConical } from "lucide-react";
import { TokenIcon } from "@/components/token-icon";
import { useT } from "@/lib/i18n";

type ActivePaper = {
  id: string; asset: string; window: string; side: "up" | "down"; entryPrice: number;
  costMicro: string; valueMicro: string; state: string;
};

/** Display-only automatic positions. Closed tests stay in the history, never in these cards. */
export function PredictPaperActive({ plays }: { plays: readonly ActivePaper[] }) {
  const t = useT();
  const open = plays.filter((p) => p.state === "open");
  if (!open.length) return null;
  return <div className="mt-3 space-y-2">{open.map((p) => {
    const up = p.side === "up", Icon = up ? ArrowUpRight : ArrowDownRight;
    const pnl = BigInt(p.valueMicro) - BigInt(p.costMicro);
    const money = (v: string | bigint) => `$${(Number(v) / 1e6).toFixed(2)}`;
    return <article key={p.id} aria-label={t("Prueba automática en curso")} className="rounded-lg border border-border bg-card p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div className="min-w-0">
          <h4 className="flex items-center gap-2 font-display text-lg font-semibold"><TokenIcon symbol={p.asset} size={22} />{p.asset}
            <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}><Icon size={14} aria-hidden />{t(up ? "Sube" : "Baja")}</span>
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">{p.window === "15m" ? "15 min" : "5 min"} · {t("Entrada")} {Math.round(p.entryPrice * 100)}%</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{t("En curso")}</span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{t("Valor simulado")}</p>
      <p className="font-display text-3xl font-semibold tabular-nums">{money(p.valueMicro)}</p>
      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs tabular-nums">
        <span className="text-muted-foreground">{t("Pones")} {money(p.costMicro)}</span>
        <span className="text-muted-foreground">PnL <strong className={pnl < 0n ? "text-destructive" : pnl > 0n ? "text-success" : "text-foreground"}>{pnl === 0n ? "" : pnl < 0n ? "−" : "+"}{money(pnl < 0n ? -pnl : pnl)}</strong></span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground"><FlaskConical size={14} className="shrink-0" aria-hidden />{t("Prueba automática · Sin dinero real")}</p>
    </article>;
  })}</div>;
}