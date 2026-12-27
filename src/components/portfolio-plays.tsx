import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TokenIcon } from "@/components/token-icon";
import { Countdown, useOpenPredictions, useSellPrediction } from "@/components/open-predictions";
import { usePrizeClaims } from "@/components/pending-claims";
import { PredictPositionCard, usdcText, usePositionOdds, roundDurationText } from "@/components/predict-position-card";
import { useT } from "@/lib/i18n";
import { MASK, useHideBalances } from "@/lib/preferences";
import { assetOfTitle, positionLeading, positionLivePnl, type PredictPosition } from "@/lib/predict";

/** Whether the play is ahead right now and the market's chance for its side; after the bell it waits for the official result. */
function PlayStatus({ p }: { p: PredictPosition }) {
  const t = useT();
  const odds = usePositionOdds(p);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  if (p.closeTime && now >= p.closeTime * 1000) return <p className="mt-1 text-xs font-semibold text-muted-foreground">⏳ {t("Confirmando el resultado…")}</p>;
  const winning = positionLeading(p.side, odds);
  const mine = p.side === "up" ? odds?.up : odds?.down;
  if (winning === null || !mine) return <p className="mt-1 text-xs text-muted-foreground">{t("Consultando…")}</p>;
  return <p className={`mt-1 flex items-center gap-1.5 text-xs font-bold ${winning ? "text-success" : "text-destructive"}`}>
    <span className={`h-1.5 w-1.5 shrink-0 animate-pulse rounded-full motion-reduce:animate-none ${winning ? "bg-success" : "bg-destructive"}`} />
    {t(winning ? "Vas ganando" : "Vas perdiendo")}<span className="font-medium tabular-nums text-muted-foreground">· {t("{v}% de probabilidad", { v: Math.round(mine * 100) })}</span>
  </p>;
}

/**
 * Mi Portafolio: one compact Doble o Nada card. Open plays show their live standing and open in full (chart, early close);
 * won plays stay here with «Reclamar» until the prize is collected. Renders nothing without plays or prizes.
 */
export function PortfolioPlays({ state }: { state: ReturnType<typeof useOpenPredictions> }) {
  const t = useT();
  const [hidden] = useHideBalances();
  const usd = (micro: string | bigint) => hidden ? MASK : `$${usdcText(micro)}`;
  const { sell, busy: selling, msg, sheet: sellSheet } = useSellPrediction(state);
  const claims = usePrizeClaims();
  const [expanded, setExpanded] = useState<string | null>(null);
  const open = state.items;
  if (open.length === 0 && claims.items.length === 0) return <>{sellSheet}{claims.sheet}</>;
  const prizes = claims.items.reduce((s, p) => s + BigInt(p.payoutMicro || "0"), 0n);
  const side = (p: PredictPosition) => { const Up = p.side === "up"; return <span className={`inline-flex items-center rounded-full px-1.5 text-[11px] font-bold ${Up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{Up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{t(Up ? "Sube" : "Baja")}</span>; };
  return <section aria-label={t("Tus jugadas de Doble o Nada")} className="mt-3 rounded-2xl border border-border bg-card p-3">
    <div className="flex items-center justify-between gap-2 px-1">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold"><Zap size={15} className="text-primary" aria-hidden />{t("Doble o Nada")}</h2>
      {prizes > 0n && <p className="text-xs font-bold tabular-nums text-success">{t("Por reclamar")} +{usd(prizes)}</p>}
    </div>
    {msg && <p role="status" className={`mt-2 px-1 text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.text}</p>}
    <ul className="mt-2 divide-y divide-border">
      {claims.items.map((p) => { const a = assetOfTitle(p.title); const profit = BigInt(p.payoutMicro || "0") - BigInt(p.costMicro || "0"); return <li key={p.pubkey} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-1 py-2.5">
        {a ? <TokenIcon symbol={a} size={28} /> : <span className="w-7" />}
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">{a ?? "—"}{side(p)}<span className="rounded-full bg-success px-1.5 text-[11px] font-bold text-success-foreground">{t("Ganaste")}</span></p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("Ganancia neta")} <span className="font-semibold tabular-nums text-success">+{usd(profit)}</span></p>
        </div>
        <Button size="sm" className="min-h-11 shrink-0 rounded-full" disabled={claims.busy} onClick={() => void claims.claim(p)}>{claims.busy && claims.flow?.p.pubkey === p.pubkey ? <Loader2 size={14} className="animate-spin" /> : `${t("Reclamar")} ${usd(p.payoutMicro || "0")}`}</Button>
      </li>; })}
      {open.map((p) => { const a = assetOfTitle(p.title); const shown = expanded === p.pubkey; const pnl = positionLivePnl(p); const marketDuration = roundDurationText(p.title); return <li key={p.pubkey} className="px-1 py-2.5">
        <button type="button" aria-expanded={shown} onClick={() => setExpanded(shown ? null : p.pubkey)} className="grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left">
          {a ? <TokenIcon symbol={a} size={28} /> : <span className="w-7" />}
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">{a ?? "—"}{side(p)}{marketDuration && <span className="text-xs font-semibold">{marketDuration}</span>}<span className="text-xs font-medium text-muted-foreground"><Countdown close={p.closeTime} /></span></span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{t("Jugaste")} <span className="font-semibold tabular-nums text-foreground">{usd(p.costMicro || "0")}</span> · {t("Premio")} <span className="font-semibold tabular-nums text-success">{usd(p.payoutMicro || "0")}</span></span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{t("PnL en vivo")} <span className={`font-semibold tabular-nums ${pnl === null ? "text-muted-foreground" : pnl >= 0n ? "text-success" : "text-destructive"}`}>{pnl === null ? "—" : hidden ? MASK : `≈ ${pnl >= 0n ? "+" : "-"}${usd(pnl < 0n ? -pnl : pnl)}`}</span></span>
            <PlayStatus p={p} />
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold">{t(shown ? "Ocultar" : "Ver jugada")}<ChevronDown size={14} className={`transition-transform ${shown ? "rotate-180" : ""}`} aria-hidden /></span>
        </button>
        {shown && <div className="mt-3"><PredictPositionCard p={p} onSell={() => void sell(p)} selling={selling === p.pubkey} disabled={!!selling} /></div>}
      </li>; })}
    </ul>
    {sellSheet}{claims.sheet}
  </section>;
}
