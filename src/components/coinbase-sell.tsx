import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBovedaSession } from "@/hooks/use-boveda-session";
import { useAffiliateReport } from "@/hooks/use-affiliate-report";
import { useT } from "@/lib/i18n";
import { solanaAddressSchema } from "@/lib/solana-data";
import { USDC_MINT, buildTransfer, readTokenBalance, toBaseUnits } from "@/lib/wallet-actions";
import { tierPercent, withdrawFee } from "@/lib/fees";
import { holdSessionForExternalFlow } from "@/components/idle-logout";
import { coinbaseSellStatus, startCoinbaseSell } from "@/lib/coinbase-offramp.functions";
import { prepareTrialExit, settleTrialExit, trialOffer } from "@/lib/activation-trial.functions";

export const SELL_FLAG = "boveda:cb-sell-pending";
export const sellFlagActive = () => { try { const v = Number(localStorage.getItem(SELL_FLAG)); return v > 0 && Date.now() - v < 15 * 60_000; } catch { return false; } };
const clearSellFlag = () => { try { localStorage.removeItem(SELL_FLAG); } catch { /* ignore */ } };
const DISMISSED_KEY = "boveda:cb-sell-dismissed";
const readDismissed = (): string[] => { try { const v = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(-20) : []; } catch { return []; } };
const addDismissed = (id: string) => { try { localStorage.setItem(DISMISSED_KEY, JSON.stringify([...readDismissed().filter((x) => x !== id), id].slice(-20))); } catch { /* ignore */ } };
type Sell = { id: string; toAddress: string; amount: string; fiat: string | null };
/** 90-day trial exit prepared by the server: one transaction that returns the $5 and charges no withdrawal fee. */
type TrialExit = { sellId: string; transaction: string; refundMicro: bigint } | { sellId: string; wait: true } | { sellId: string; failed: string } | { sellId: string; none: true };
const fmt = (v: bigint) => (Number(v) / 1e6).toFixed(2);

/** Coinbase-hosted sell: user picks bank/card at Coinbase, then signs one USDC transfer (+tiered fee) to Coinbase's deposit address. */
export function CoinbaseSell({ wallet, onReadyChange }: { wallet: string; onReadyChange?: (ready: boolean) => void }) {
  const t = useT();
  const { signAndSend } = useBovedaSession();
  const reportAffiliate = useAffiliateReport();
  const startFn = useServerFn(startCoinbaseSell);
  const statusFn = useServerFn(coinbaseSellStatus);
  const trialFn = useServerFn(prepareTrialExit);
  const settleFn = useServerFn(settleTrialExit);
  const offerFn = useServerFn(trialOffer);
  const [offer, setOffer] = useState(false);
  const [trial, setTrial] = useState<TrialExit | null>(null);
  const [refunded, setRefunded] = useState<bigint | null>(null);
  useEffect(() => { void offerFn().then((r) => setOffer(r.open)).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<"idle" | "opening" | "waiting" | "ready" | "sending" | "done">("idle");
  const [sell, setSell] = useState<Sell | null>(null);
  const [sig, setSig] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  useEffect(() => { onReadyChange?.(phase === "ready"); }, [phase, onReadyChange]);
  const timer = useRef<number | null>(null);
  const release = useRef<(() => void) | null>(null);
  const hold = () => { release.current?.(); release.current = holdSessionForExternalFlow(); };
  const unhold = () => { release.current?.(); release.current = null; };
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); release.current?.(); }, []);
  const dismissed = useRef<string | null>(null);
  const autoSign = useRef<string | null>(null);
  const phaseRef = useRef(phase); phaseRef.current = phase;
  async function check() {
    if (phaseRef.current !== "idle" && phaseRef.current !== "waiting") return false;
    const s = await statusFn().catch(() => null);
    if (s?.success && s.sell && s.sell.id !== dismissed.current && !readDismissed().includes(s.sell.id) && solanaAddressSchema.safeParse(s.sell.toAddress).success && toBaseUnits(s.sell.amount, "USDC")) {
      if (timer.current) window.clearInterval(timer.current);
      setSell(s.sell); setPhase("ready"); autoSign.current = s.sell.id; return true;
    }
    return false;
  }
  useEffect(() => {
    // Coinbase may take a few seconds to register the order after redirect: retry briefly.
    let tries = 0; let stop = false;
    const poll = async () => { if (stop || ++tries > 8) return; if (!(await check()) && sellFlagActive()) window.setTimeout(poll, 3000); };
    void poll();
    const onBack = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", onBack); window.addEventListener("focus", onBack);
    return () => { document.removeEventListener("visibilitychange", onBack); window.removeEventListener("focus", onBack); stop = true; };
  }, []);
  useEffect(() => { readTokenBalance(wallet, USDC_MINT).then(setBalance).catch(() => setBalance(null)); }, [wallet, sig]);

  async function open() {
    setError(null); setPhase("opening");
    try { localStorage.setItem(SELL_FLAG, String(Date.now())); } catch { /* ignore */ }
    const popup = window.open("", "_blank");
    hold();
    const r = await startFn({ data: { wallet, origin: window.location.origin } });
    if (!r.success) { popup?.close(); unhold(); setError(t(r.error)); setPhase("idle"); return; }
    if (popup) popup.location.href = r.url; else window.location.href = r.url;
    setPhase("waiting");
    let n = 0;
    timer.current = window.setInterval(async () => {
      if (++n > 120) { window.clearInterval(timer.current!); unhold(); setPhase("idle"); return; }
      await check();
    }, 5000);
  }

  const units = sell ? toBaseUnits(sell.amount, "USDC") : null;
  // The server decides whether this sale is the free 90-day exit; nothing is signed until it answers.
  const sellId = sell?.id ?? null;
  async function checkTrial(id: string) {
    setTrial(null);
    const r = await trialFn({ data: { wallet } }).catch(() => null);
    if (!r || !r.success) { setTrial({ sellId: id, failed: r && !r.success ? r.error : "No se pudo preparar tu salida sin costo. Inténtalo de nuevo en unos minutos. No se movió dinero." }); return; }
    if (!r.trial) { setTrial({ sellId: id, none: true }); return; }
    if (r.pending) { setTrial({ sellId: id, wait: true }); return; }
    if (r.sellId !== id) { setTrial({ sellId: id, none: true }); return; }
    setTrial({ sellId: id, transaction: r.transaction, refundMicro: BigInt(r.refundMicro) });
  }
  useEffect(() => { if (sellId) void checkTrial(sellId); else setTrial(null); }, [sellId]); // eslint-disable-line react-hooks/exhaustive-deps
  const exit = trial && sell && trial.sellId === sell.id ? trial : null;
  const free = exit && "transaction" in exit ? exit : null;
  const blocked = exit && ("wait" in exit || "failed" in exit) ? exit : null;
  const fee = units && !free ? withdrawFee(units) : 0n;
  const total = units ? units + fee - (free ? free.refundMicro : 0n) : 0n;
  const short = balance != null && total > balance;

  async function send() {
    if (!sell || !units) return;
    if (!exit || blocked) return;
    setPhase("sending"); setError(null);
    try {
      if (free) {
        const s = await signAndSend(Uint8Array.from(atob(free.transaction), (c) => c.charCodeAt(0)));
        setRefunded(free.refundMicro); setSig(s); setPhase("done"); clearSellFlag(); unhold(); void settleFn().catch(() => {});
        return;
      }
      const s = await signAndSend(await buildTransfer({ from: wallet, to: sell.toAddress, asset: "USDC", amount: units, fee })); setSig(s); setPhase("done"); clearSellFlag(); unhold(); if (fee > 0n) void reportAffiliate(s, "withdraw");
    }
    catch (e) { setError(e instanceof Error ? e.message : t("No se pudo completar la operación.")); setPhase("ready"); if (free) void settleFn().then(() => checkTrial(sell.id)).catch(() => {}); }
  }

  // Pop the wallet signature automatically once per pending sell (review details stay visible).
  useEffect(() => {
    if (phase === "ready" && sell && units && exit && !blocked && !short && balance != null && autoSign.current === sell.id) { autoSign.current = null; void send(); }
  }, [phase, sell, balance, exit]); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === "done" && sig) return <div data-sofia-stop role="status" className="grid gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm"><p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={16} />{t("¡Listo! El dinero llegará a tu saldo de Coinbase.")}</p>{refunded != null && <p className="text-xs">{t("Te devolvimos los {amount} de tu activación y no pagaste tarifa de retiro.", { amount: `$${fmt(refunded)}` })}</p>}<a className="text-xs underline" href={`https://solscan.io/tx/${sig}`} target="_blank" rel="noopener noreferrer">{t("Ver comprobante")}</a></div>;

  if ((phase === "ready" || phase === "sending") && sell && units) return <div data-sofia-stop={phase === "sending" ? "" : undefined} className="grid gap-3">
    <div className="grid gap-1 rounded-lg border p-3 text-xs">
      <div className="flex justify-between"><span>{t("Vendes en Coinbase")}</span><span>{fmt(units)} USDC</span></div>
      {free ? <>
        <div className="flex justify-between"><span>{t("Comisión de Bóveda Market (prueba de 90 días)")}</span><span>0.00 USDC</span></div>
        <div className="flex justify-between font-semibold text-primary"><span>{t("Devolución de tu activación")}</span><span>+{fmt(free.refundMicro)} USDC</span></div>
      </> : <div className="flex justify-between"><span>{t("Comisión de Bóveda Market ({p}%)", { p: String(tierPercent(units || 0n, "withdraw")) })}</span><span>{fmt(fee)} USDC</span></div>}
      <div className="flex justify-between"><span>{t("Costo de red")}</span><span>{"< $0.01"}</span></div>
      <div className="flex justify-between text-sm"><span>{t("Sale de tu wallet")}</span><b>{fmt(total)} USDC</b></div>
      {sell.fiat && <div className="flex justify-between text-sm"><span>{t("Recibes en tu saldo de Coinbase")}</span><b>{sell.fiat}</b></div>}
    </div>
    {blocked && <p role="status" className="text-xs text-muted-foreground">{"wait" in blocked ? t("Tu salida sin costo ya está en curso. Espera un minuto y vuelve a intentarlo.") : t(blocked.failed)}</p>}
    {blocked && <Button variant="outline" size="sm" onClick={() => void checkTrial(sell.id)}>{t("Reintentar")}</Button>}
    {offer && exit && "none" in exit && <p className="text-xs text-muted-foreground">{t("La oferta exige cerrar todas tus bóvedas y vender el 100% de tu saldo en dólares mediante Coinbase desde Billetera dentro de los primeros 90 días. No aplica a ventas parciales ni a transferencias a otras billeteras, servicios o personas.")}</p>}
    {short && <p className="text-xs text-muted-foreground">{t("Saldo disponible insuficiente para esta cantidad")}</p>}
    {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
    <Button data-sofia="confirm" disabled={short || phase === "sending" || !exit || !!blocked} onClick={() => void send()}>{phase === "sending" ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />}{phase === "sending" ? t("Firma en tu wallet…") : t("Confirmar retiro")}</Button>
    <Button variant="ghost" size="sm" disabled={phase === "sending"} onClick={() => { dismissed.current = sell.id; addDismissed(sell.id); autoSign.current = null; if (timer.current) window.clearInterval(timer.current); clearSellFlag(); setSell(null); setError(null); setPhase("idle"); unhold(); }}>{t("Descartar y empezar de nuevo")}</Button>
  </div>;

  return <div data-sofia-stop={phase !== "idle" ? "" : undefined} className="grid gap-2">
    <Button data-sofia="guide" onClick={() => void open()} disabled={phase === "opening" || phase === "waiting"}>{phase === "idle" ? <ExternalLink size={16} /> : <LoaderCircle className="animate-spin" size={16} />}{phase === "waiting" ? t("Termina en Coinbase y vuelve aquí…") : t("Retirar a mi saldo de Coinbase")}</Button>
    <p className="text-xs text-muted-foreground">{t("Tu saldo de Coinbase ya viene elegido: el dinero queda disponible al instante. Vuelve a Bóveda Market y confirma.")}</p>
    {offer && <div className="rounded-lg border border-primary/40 bg-primary/10 p-2.5 text-xs leading-5"><p>{t("Tu prueba de confianza de 90 días es exclusiva para la venta de Coinbase desde Billetera. Si cierras todas tus bóvedas y vendes el 100% de tu saldo en dólares dentro del plazo, te devolvemos los $5 de la primera activación y no cobramos tarifa de retiro de Bóveda.")}</p><p className="mt-1 text-muted-foreground">{t("Las transferencias a otras billeteras, servicios o personas anulan la oferta. No cubre pérdidas del mercado ni cargos de Coinbase, conversión o red.")}</p></div>}
    {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
  </div>;
}
