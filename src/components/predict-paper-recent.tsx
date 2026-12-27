import { useEffect, useState } from "react";
import { useLocale, useT } from "@/lib/i18n";

type RecentPaper = {
  id: string; asset: string; window: string; side: "up" | "down"; entryPrice: number;
  costMicro: string; valueMicro: string; state: string; at: number;
  openedAt?: number; closedAt?: number | null; roundCloseAt?: number;
};

/** Display-only clock: never advances or closes the simulated position. */
export function PredictPaperRecent({ plays }: { plays: readonly RecentPaper[] }) {
  const t = useT(), locale = useLocale();
  const [now, setNow] = useState(0);
  const running = plays.some((p) => p.state === "open");
  useEffect(() => {
    setNow(Date.now());
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);
  if (!plays.length) return null;
  return <ul aria-label={t("Pruebas automáticas recientes")} className="mt-2 space-y-2 border-t border-border pt-2 text-[11px] leading-snug text-muted-foreground">{plays.map((p) => {
    const pnl = BigInt(p.valueMicro) - BigInt(p.costMicro);
    const open = p.state === "open";
    // Older responses have only `at`: for closed plays it is the close, not the entry.
    const start = p.openedAt ?? (open ? p.at : null);
    const end = open ? now : p.closedAt;
    const validStart = start != null && Number.isFinite(start) && start > 0;
    const validEnd = end != null && Number.isFinite(end) && validStart && end >= start;
    const seconds = validEnd ? Math.floor((end - start!) / 1000) : null;
    const duration = seconds == null ? "—" : seconds < 60 ? t("{s} s", { s: seconds }) : t("{m} min {s} s", { m: Math.floor(seconds / 60), s: seconds % 60 });
    const time = now > 0 && validStart ? new Date(start).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", hour12: true }) : "—";
    // The market's interval comes from its own deadline, never from when the play entered or closed.
    const roundMs = p.window === "5m" ? 300_000 : p.window === "15m" ? 900_000 : p.window === "4h" ? 14_400_000 : null;
    const roundEnd = p.roundCloseAt;
    const roundTime = now > 0 && roundMs != null && roundEnd != null && Number.isFinite(roundEnd) && roundEnd > roundMs
      ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true }).formatRange(new Date(roundEnd - roundMs), new Date(roundEnd))
      : null;
    return <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2">
      <span className="min-w-0 truncate">{p.asset} · {p.window === "4h" ? "4 h" : p.window === "15m" ? "15 min" : "5 min"} · {t(p.side === "up" ? "Sube" : "Baja")} · {Math.round(p.entryPrice * 100)}% · {t(open ? "En curso" : p.state === "take" ? "Meta alcanzada" : p.state === "stop" ? "Límite de pérdida" : "Ronda terminada")}</span>
      <span className={`font-semibold tabular-nums ${pnl < 0n ? "text-destructive" : pnl > 0n ? "text-success" : ""}`}>{pnl === 0n ? "" : pnl < 0n ? "−" : "+"}${(Number(pnl < 0n ? -pnl : pnl) / 1e6).toFixed(2)}</span>
      <span className="col-span-2 mt-0.5 tabular-nums">{time} · {open ? t("lleva {d}", { d: duration }) : duration}</span>
      {roundTime && <span className="col-span-2 mt-0.5 tabular-nums">{t("Ronda {time}", { time: roundTime })}</span>}
    </li>;
  })}</ul>;
}