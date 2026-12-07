import { CoinbaseCoinsOption } from "@/components/coin-arrival";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Copy, Loader2, RefreshCw, XCircle } from "lucide-react";
import { Button } from "./ui/button";
import { TapAmount } from "./ui/tap-amount";
import { useI18n } from "@/lib/i18n";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { INCOMING_SOURCES, incomingGuide, incomingAmount, isPyusdSource, type IncomingSource } from "@/lib/incoming-deposit";
import { WITHDRAW_BRANDS } from "@/lib/withdraw-brands";
import { MoneyGuidesRow } from "@/components/withdraw-picker";
import { cancelIncomingDeposit, incomingDepositQuote, incomingDepositStatus, resumeIncomingDeposit, startIncomingDeposit } from "@/lib/incoming-deposit.functions";
import { guideHref } from "./guide-layout";
import { holdSessionForExternalFlow } from "./idle-logout";
import { ActionSuccess } from "./action-success";
import { TelegramAlerts } from "./telegram-alerts";
import { SofiaGuide } from "./sofia-guide";
import { OpenAppCard } from "./open-app-card";
import { sendAppLink } from "@/lib/app-links";
import { INCOMING_PICK_STEPS, INCOMING_PREPARE_STEPS, INCOMING_RECEIVE_STEPS } from "@/lib/sofia-guide";

/** PayPal/Venmo use open-amount provider orders: the person types the amount inside their app. */
const OPEN_AMOUNT = true;
type Entry = Awaited<ReturnType<typeof startIncomingDeposit>>;
type Quote = Awaited<ReturnType<typeof incomingDepositQuote>>;
export function IncomingFunds({ onClose, onStart, initialAmount, onBusy, onContinue, onBackToOptions, initialSource }: { initialSource?: IncomingSource; onBackToOptions?: () => void; onContinue?: () => void; onClose: () => void; onStart?: () => Promise<void>; initialAmount?: string; onBusy?: (v: boolean) => void }) {
  const { t, lang } = useI18n(), session = useBovedaSession(), cache = useQueryClient();
  const quoteFn = useServerFn(incomingDepositQuote), start = useServerFn(startIncomingDeposit), resume = useServerFn(resumeIncomingDeposit), statusFn = useServerFn(incomingDepositStatus), cancelFn = useServerFn(cancelIncomingDeposit);
  const [cancelling, setCancelling] = useState(false);
  const [source, setSource] = useState<IncomingSource | null>(initialSource ?? null), [amount, setAmount] = useState(initialAmount ?? "25");
  const [entry, setEntry] = useState<Entry | null>(null), [entries, setEntries] = useState<Entry[]>([]), [quote, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false), [loading, setLoading] = useState(true), [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null), [copied, setCopied] = useState(false), [now, setNow] = useState(Date.now());
  const quoteRun = useRef(0), completed = useRef(false), resumedVenmo = useRef(false);
  const wallet = session.walletAddress;
  const navigate = useNavigate();
  useEffect(() => { if (!wallet) return; let alive = true; void resume({ data: { wallet } }).then((rows) => { if (!alive) return; setEntries(rows); const r = initialSource ? rows.find((row) => row.source === initialSource) : null; if (r) { setEntry(r); setSource(r.source as IncomingSource); if (r.source === "venmo" && !r.closed && !r.credited && r.deposit_address && Date.parse(r.expires_at) > Date.now() && !resumedVenmo.current) { resumedVenmo.current = true; window.__lovableEvents?.track?.("project.venmo_quote_resumed", {}); } } }).catch((e: unknown) => { if (alive) setError(e instanceof Error ? e.message : "No se pudo comprobar la recepción."); }).finally(() => { if (alive) setLoading(false); }); return () => { alive = false; }; }, [wallet, resume, initialSource]);
  useEffect(() => { onBusy?.(busy); return () => onBusy?.(false); }, [busy, onBusy]);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    if (!source || !isPyusdSource(source) || entry || !wallet || OPEN_AMOUNT) { setQuote(null); return; }
    const id = ++quoteRun.current;
    setQuote(null); setError(null);
    if (!incomingAmount.safeParse(amount).success) return;
    const update = () => { if (document.visibilityState === "hidden") return; void quoteFn({ data: { wallet, source, amount } }).then((q) => { if (quoteRun.current === id) { setQuote(q); setError(null); } }).catch((e: unknown) => { if (quoteRun.current === id) setError(e instanceof Error ? e.message : "La recepción no está disponible ahora."); }); };
    const debounce = setTimeout(update, 500), timer = setInterval(update, 30_000);
    return () => { ++quoteRun.current; clearTimeout(debounce); clearInterval(timer); };
  }, [source, amount, wallet, entry, quoteFn]);
  useEffect(() => {
    if (!entry || entry.closed) return;
    const release = holdSessionForExternalFlow();
    let stopped = false, reading = false;
    const poll = async () => { if (reading) return; reading = true; try { const r = await statusFn({ data: { id: entry.id } }); if (!stopped) { setEntry(r); setEntries((current) => current.map((item) => item.id === r.id ? r : item)); setError(null); } } catch (e) { if (!stopped) setError(e instanceof Error ? e.message : "No se pudo comprobar la recepción."); } finally { reading = false; } };
    const timer = setInterval(() => void poll(), 15_000);
    return () => { stopped = true; clearInterval(timer); release(); };
  }, [entry?.id, entry?.closed, statusFn]);
  useEffect(() => { if (!entry?.deposit_address) { setQr(null); return; } let alive = true; void import("qrcode").then((m) => m.toDataURL(entry.deposit_address ?? "", { width: 224, margin: 1 })).then((s) => { if (alive) setQr(s); }).catch(() => {}); return () => { alive = false; }; }, [entry?.deposit_address]);
  useEffect(() => { if (entry?.credited && !completed.current) { completed.current = true; void cache.invalidateQueries(); } }, [entry?.credited, cache]);
  async function prepare() {
    if (!wallet || !source || busy) return;
    setBusy(true); setError(null); ++quoteRun.current;
    try { await onStart?.(); const r = await start({ data: OPEN_AMOUNT ? { wallet, source } : { wallet, source, amount } }); setEntry(r); setEntries((current) => [...current.filter((item) => item.source !== r.source), r]); setSource(r.source as IncomingSource); } catch (e) { setError(e instanceof Error ? e.message : "La recepción no está disponible ahora."); } finally { setBusy(false); }
  }
  if (loading) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin" size={16} />{t("Comprobando recepción…")}</p>;
  if (!source) return <SofiaGuide steps={INCOMING_PICK_STEPS} stage="pick-source"><div className="grid gap-3"><p className="text-sm text-muted-foreground">{t("¿Desde dónde traes tus dólares?")}</p><div data-sofia="source" className="grid grid-cols-3 gap-2">{INCOMING_SOURCES.map((id) => { const b = WITHDRAW_BRANDS[id], current = entries.find((item) => item.source === id && !item.closed && !item.credited), ready = current && Date.parse(current.expires_at) > now; return <Button key={id} variant="outline" onClick={() => { setSource(id); setEntry(current ?? null); if (current?.source === "venmo" && ready && current.deposit_address && !resumedVenmo.current) { resumedVenmo.current = true; window.__lovableEvents?.track?.("project.venmo_quote_resumed", {}); } window.__lovableEvents?.track?.("project.deposit_method_selected", { method: id, list: "sources" }); }} className={`incoming-${id} incoming-brand h-auto min-h-20 min-w-0 flex-col gap-1 px-1 py-2`}><img src={b.logo} alt="" width={28} height={28} className="size-7 rounded-md ring-1 ring-border" /><span className="w-full whitespace-normal text-xs leading-tight">{t(b.name)}</span>{ready ? <span className="flex items-center gap-1 text-[10px] font-semibold text-primary"><span className="size-1.5 rounded-full bg-primary" />{t("Dirección lista")}</span> : <span className="text-[10px] text-muted-foreground">{isPyusdSource(id) ? "PYUSD → $" : t("Dólares")}</span>}</Button>; })}</div>{error && <p role="alert" className="text-xs text-destructive">{t(error)}</p>}<MoneyGuidesRow /></div></SofiaGuide>;
  const b = WITHDRAW_BRANDS[source], g = incomingGuide(source), pyusd = isPyusdSource(source);
  const expired = !!entry && now >= Date.parse(entry.expires_at), minutes = entry ? Math.max(0, Math.floor((Date.parse(entry.expires_at) - now) / 60_000)) : 0;
  return <SofiaGuide steps={entry ? INCOMING_RECEIVE_STEPS : INCOMING_PREPARE_STEPS} stage={`${source}-${entry ? "receive" : "prepare"}`} blocked={busy || !!entry?.closed || !!entry?.credited || (pyusd && expired)}><div className="grid gap-3">
    <div className={`incoming-${source} incoming-brand flex items-center gap-3 rounded-lg border p-3`}><img src={b.logo} alt="" className="size-8 rounded-md ring-1 ring-border" /><div className="min-w-0 flex-1"><p className="font-semibold">{t(b.name)}</p><p className="text-xs text-muted-foreground">{pyusd ? "PYUSD → " : ""}{t("Dólares disponibles")}</p></div>{!entry ? <Button size="icon" variant="ghost" aria-label={t("Cambiar origen")} onClick={() => { setSource(null); window.__lovableEvents?.track?.("project.deposit_list_returned", { source, list: "sources", control: "back" }); }}><ArrowLeft size={18} /></Button> : !entry.closed && !entry.credited ? <Button size="icon" variant="ghost" aria-label={t(onBackToOptions ? "Cambiar método de depósito" : "Cambiar origen")} onClick={() => { if (onBackToOptions) onBackToOptions(); else { setEntry(null); setSource(null); } window.__lovableEvents?.track?.("project.deposit_list_returned", { source, list: onBackToOptions ? "methods" : "sources", control: "back" }); }}><ArrowLeft size={18} /></Button> : null}</div>
    {source === "coinbase" && !entry && wallet && !initialSource && <CoinbaseCoinsOption wallet={wallet} />}
    {g && <Link data-sofia="guide" to={guideHref(g.to, lang)} target="_blank" rel="noopener noreferrer" className="flex min-h-8 items-center gap-1 text-xs text-primary underline"><BookOpen size={14} />{t("Guía paso a paso")}</Link>}
    {entry?.credited ? <ActionSuccess title={t("Tus dólares ya están disponibles")} body={t("Recibir fondos no abre tu bóveda automáticamente. Revisa una cotización nueva para comenzar.")} signature={entry.settle_hash} amount={{ value: (Number(entry.received_micro) / 1e6).toFixed(2), unit: "$" }} destination={null} doneLabel={t("Abrir mi bóveda")} onClose={() => { if (onContinue) onContinue(); else { onClose(); void navigate({ to: "/app" }); } }} /> : entry?.closed ? <><p role="status" className="text-sm">{t(entry.status === "refunded" ? "El proveedor devolvió PYUSD a tu billetera. No son dólares disponibles todavía; consulta a Sofía." : pyusd ? "La dirección temporal venció. Si ya enviaste, no repitas el envío; conserva el comprobante y consulta a Sofía." : "El seguimiento terminó. Tu dirección personal sigue siendo válida; revisa el saldo en Billetera.")}</p><Button onClick={onClose}>{t("Cerrar")}</Button></> : entry ? <>
      {entry.deposit_address ? <><div data-sofia="currency" className="flex items-center gap-3"><div className="shrink-0 rounded-md bg-card p-1 ring-1 ring-border">{qr ? <img src={qr} alt={t("Código QR de tu dirección")} className="size-20" /> : <div className="size-20 animate-pulse bg-muted" />}</div><div className="grid min-w-0 gap-2"><p className="text-xs text-muted-foreground">{t("Moneda")}: <strong className="text-foreground">{pyusd ? "PYUSD" : "USDC"}</strong><br />{t("Red")}: <strong className="text-foreground">Solana</strong></p>{pyusd && (entry.quote_id ? <p className="text-sm">{t("Enviar exactamente")}: <strong>{entry.deposit_amount} PYUSD</strong></p> : <p className="text-sm">{t("Envía la cantidad que quieras")}{entry.deposit_min ? <> · {t("mínimo")} <strong>{Number(entry.deposit_min).toFixed(2)} PYUSD</strong></> : null}</p>)}</div></div><code className="break-all rounded-md bg-muted p-2 text-xs">{entry.deposit_address}</code>
      {pyusd && (entry.quote_id ? <><p className="text-sm font-semibold">{t("Recibirás")}: ${Number(entry.settle_amount).toFixed(2)}</p><p className="text-xs text-muted-foreground">{expired ? t("No envíes: el plazo de esta dirección terminó. Si ya enviaste, espera el seguimiento.") : t("Envía antes de {n} min; comprueba que el proveedor reciba la cantidad exacta.", { n: minutes })}</p></> : <p className="text-xs text-muted-foreground">{expired ? t("No envíes: el plazo de esta dirección terminó. Si ya enviaste, espera el seguimiento.") : entry.settle_amount ? t("Recibirás {n} dólares disponibles.", { n: Number(entry.settle_amount).toFixed(2) }) : t("Escribe el monto en {app}. Al llegar, se convierte a dólares disponibles al cambio de ese momento.", { app: t(b.name) })}</p>)}
      <Button data-sofia="copy" className="sheet-action w-full" disabled={pyusd && expired} onClick={() => { void navigator.clipboard.writeText(entry.deposit_address ?? "").then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => setError("No se pudo copiar. Selecciona la dirección manualmente.")); }}><Copy size={16} />{t(copied ? "Copiado" : "Copiar dirección")}</Button>{!(pyusd && expired) && (() => { const l = sendAppLink(source, entry.deposit_address ?? ""); return l ? <OpenAppCard link={l} name={t(b.name)} logo={b.logo} {...(source === "billetera" ? { label: t("Abrir mi billetera") } : {})} /> : null; })()}</> : <p className="flex items-center gap-2 text-sm"><Loader2 size={16} className="animate-spin" />{t("Preparando recepción. No envíes dinero todavía.")}</p>}
      <p data-sofia="status" className="flex items-center gap-2 text-xs text-muted-foreground"><RefreshCw size={12} />{t(entry.status === "settled" ? "El proveedor envió; comprobando llegada a tu billetera…" : "Esperando la transferencia…")}</p><details><summary className="min-h-8 cursor-pointer text-xs text-primary">{t("Avisarme por Telegram")}</summary><TelegramAlerts /></details>{!entry.credited && entry.status !== "settled" ? <div data-sofia="cancel" className="grid border-t border-border pt-2"><Button variant="outline" className="w-full whitespace-normal border-destructive/60 text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={cancelling} onClick={async () => { setCancelling(true); try { await cancelFn({ data: { id: entry.id, notSent: true } }); window.__lovableEvents?.track?.("project.deposit_list_returned", { source, list: onBackToOptions ? "methods" : "sources", control: "cancel" }); setEntries((current) => current.filter((item) => item.id !== entry.id)); if (onBackToOptions) onBackToOptions(); else { setEntry(null); setSource(null); setError(null); } } catch (e) { setError(e instanceof Error ? e.message : "No se pudo cancelar la cotización."); } finally { setCancelling(false); } }}>{cancelling ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}{t(pyusd ? "Cancelar cotización" : "Cancelar depósito")}</Button></div> : null}
    </> : <>
      {pyusd && !OPEN_AMOUNT && <><div data-sofia="amount"><TapAmount prefix="$" label={t("Cantidad a enviar (PYUSD)")} value={amount} onChange={setAmount} /></div><div className="grid grid-cols-3 gap-2">{["25", "50", "100"].map((v) => <Button key={v} size="sm" variant={amount === v ? "default" : "secondary"} onClick={() => setAmount(v)}>${v}</Button>)}</div><div aria-live="polite" className="min-h-12 text-sm"><p>{t("Recibes aproximadamente")}: <strong>{quote ? `$${Number(quote.settleAmount).toFixed(2)}` : "—"}</strong></p><p className="text-xs text-muted-foreground">{t("Cotización en vivo; la cantidad final aparece junto a la dirección.")}</p></div></>}
      <Button data-sofia="prepare" className="sheet-action w-full whitespace-normal" aria-busy={busy} aria-live="polite" disabled={busy || (pyusd && !OPEN_AMOUNT && (!quote || !incomingAmount.safeParse(amount).success || now >= Date.parse(quote.expiresAt)))} onClick={() => void prepare()}>{busy && <Loader2 size={16} className="shrink-0 animate-spin motion-reduce:animate-none" />}{t(busy ? "Preparando dirección de depósito…" : "Mostrar dirección de depósito")}</Button>
    </>}
    {error && <p role="alert" className="text-xs text-destructive">{t(error)}</p>}
  </div></SofiaGuide>;
}
