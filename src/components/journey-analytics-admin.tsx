import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Headset, RefreshCw } from "lucide-react";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useI18n } from "@/lib/i18n";
import { getJourneyAnalytics } from "@/lib/journey-analytics.functions";
import { Button } from "./ui/button";

type Row = { cohort: string; accounts: number; completed: number; deposit_cards: number; verified_deposits: number };
export function JourneyAnalyticsAdmin() {
  const session = useBovedaSession();
  const { lang } = useI18n(); const en = lang === "en";
  const read = useServerFn(getJourneyAnalytics);
  const [rows, setRows] = useState<Row[] | null>(null), [error, setError] = useState(false), [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true); setError(false);
    try { const token = await session.getAccessToken?.(); if (!token) throw new Error(); const r = await read({ data: { token } }); if (!r.success) throw new Error(); setRows(r.rows); }
    catch { setError(true); } finally { setBusy(false); }
  };
  useEffect(() => { void load(); }, []);
  return <div className="border-y border-border py-4">
    <div className="flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-semibold"><Headset size={18} className="text-sofia-text" />{en ? "Sofía · First vault" : "Sofía · Primera bóveda"}</h3><Button variant="ghost" size="icon" aria-label={en ? "Refresh guidance metrics" : "Actualizar medición de Sofía"} disabled={busy} onClick={() => void load()}><RefreshCw size={16} className={busy ? "animate-spin" : ""} /></Button></div>
    {error ? <p role="alert" className="mt-3 text-sm text-destructive">{en ? "Guidance metrics could not be loaded." : "No se pudo cargar la medición de Sofía."}</p> : <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">{["sofia", "unobserved"].map((cohort) => { const r = rows?.find((v) => v.cohort === cohort); const n = r?.accounts ?? 0; return <div key={cohort} className="min-w-0"><p className="text-sm font-semibold">{cohort === "sofia" ? (en ? "With Sofía" : "Con Sofía") : (en ? "No guidance observed" : "Sin guía observada")}</p><dl className="mt-2 space-y-2 text-sm">{[[en ? "Accounts observed" : "Cuentas observadas", n], [en ? "Tour completed" : "Tour completado", r?.completed ?? 0], [en ? "Deposit card" : "Tarjeta de depósito", r?.deposit_cards ?? 0], [en ? "Verified deposit" : "Depósito verificado", r?.verified_deposits ?? 0]].map(([label, value]) => <div key={label} className="flex justify-between gap-2 border-b border-border pb-1"><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold tabular-nums">{rows ? value : "—"}</dd></div>)}</dl><p className="mt-2 font-semibold text-primary">{rows && n > 0 ? `${((r?.verified_deposits ?? 0) / n * 100).toFixed(1)}%` : "—"} <span className="text-xs font-normal text-muted-foreground">{en ? "with a verified deposit" : "con depósito verificado"}</span></p></div>; })}</div>}
    <p className="mt-3 text-xs leading-5 text-muted-foreground">{en ? "Tracking starts with this update. Guidance is attributed before the first verified deposit; missing observations do not prove a direct journey. Test and operator accounts are excluded." : "La medición comienza con esta actualización. La guía se atribuye antes del primer depósito verificado; la falta de registros no demuestra una ruta directa. Se excluyen las cuentas de prueba y del operador."}</p>
  </div>;
}